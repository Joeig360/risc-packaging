"""Local browser regression: inquiry and GA collection requests are intercepted, never sent.
Requires Python Playwright and Chrome; start local app with analytics enabled on port 3210.
"""
import json
import os
import unittest
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:3210'
CHROME = os.environ.get('TEST_CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')

class InquiryAnalyticsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(executable_path=CHROME, headless=True)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.context = self.browser.new_context()
        self.page = self.context.new_page()
        self.collect = []
        self.submissions = []
        self.status_code = 200
        self.payload = {'success': True}
        def guard_other_external(route):
            req = route.request
            if req.url.startswith(BASE): return route.continue_()
            data = unquote(unquote(req.url + ' ' + str(req.headers)))
            markers = ['PRIVATE_NAME_SENTINEL', 'private@example.invalid', '5551239876', 'PRIVATE_MESSAGE_SENTINEL', 'PRIVATE_COMPANY_SENTINEL']
            if req.url.startswith('https://www.googletagmanager.com/gtag/js') and not any(m in data for m in markers):
                return route.continue_()
            return route.abort()
        self.context.route('**/*', guard_other_external)
        def handle_inquiry(route):
            self.submissions.append(1)
            route.fulfill(status=self.status_code, content_type='application/json', body=json.dumps(self.payload))
        def handle_collection(route):
            req = route.request
            self.collect.append(req.url + ' ' + (req.post_data or ''))
            route.abort()
        self.context.route('**/api/inquiries', handle_inquiry)
        self.context.route('**/g/collect**', handle_collection)
        self.context.route('**/j/collect**', handle_collection)

    def tearDown(self):
        self.context.close()

    def fill_form(self, inquiry_type):
        self.page.goto(BASE + '/start-a-project?product=pdrn-recovery-ampoule&source=%2Fproducts&ignored=private%40example.invalid', wait_until='domcontentloaded')
        self.page.wait_for_function("typeof window.gtag === 'function'", timeout=15000)
        self.page.get_by_label('Full Name', exact=True).fill('PRIVATE_NAME_SENTINEL')
        self.page.get_by_label('Company', exact=True).fill('PRIVATE_COMPANY_SENTINEL')
        self.page.get_by_label('Work Email', exact=True).fill('private@example.invalid')
        self.page.get_by_label('Country / Region', exact=True).fill('Testland')
        self.page.get_by_label('Phone / WhatsApp').fill('5551239876')
        self.page.get_by_label('Message / Project Details' if inquiry_type != 'customize' else 'Notes').fill('PRIVATE_MESSAGE_SENTINEL') if inquiry_type == 'start-project' else None
        if inquiry_type != 'start-project':
            self.page.locator('input[name="inquiryType"][value="' + inquiry_type + '"]').check(force=True)
            self.page.get_by_label('Project Details' if inquiry_type == 'samples' else 'Notes', exact=False).fill('PRIVATE_MESSAGE_SENTINEL')
            self.page.get_by_label('Product Code').fill('PRIVATE_EDITABLE_CODE')
            if inquiry_type == 'customize':
                self.page.get_by_label('Formula', exact=True).check(force=True)
        else:
            self.page.get_by_label('Business Area').select_option(label='Skincare')
        self.page.locator('input[type="checkbox"]').last.check()

    def check_event(self, inquiry_type):
        self.fill_form(inquiry_type)
        button = self.page.locator('button[type="submit"]')
        button.evaluate("button => { const form=button.form; form.requestSubmit(); form.requestSubmit(); }")
        self.page.get_by_text('Your inquiry has been received.', exact=False).wait_for(timeout=10000)
        # The real tag loads asynchronously and may batch its collection request.
        for _ in range(24):
            if any('en=generate_lead' in unquote(unquote(item)) for item in self.collect):
                break
            self.page.wait_for_timeout(500)
        self.assertEqual(len(self.submissions), 1)
        commands = self.page.evaluate("Array.from(window.dataLayer || []).filter(x => x[0] === 'event' && x[1] === 'generate_lead').map(x => Array.from(x))")
        self.assertEqual(len(commands), 1, commands)
        params = commands[0][2]
        self.assertEqual(params['inquiry_type'], inquiry_type)
        self.assertEqual(params['source_page'], '/products')
        self.assertEqual(params['product_code'], 'PDRN01')
        self.assertEqual(params['product_id'], 'pdrn-recovery-ampoule')
        self.assertEqual(params['send_to'], 'G-C12E3KZ0LD')
        combined = json.dumps(commands)
        for sensitive in ['PRIVATE_NAME_SENTINEL','private@example.invalid','5551239876','PRIVATE_MESSAGE_SENTINEL','PRIVATE_EDITABLE_CODE']:
            self.assertNotIn(sensitive, combined)
        # Real Google tag JS constructs the collection request. It is intercepted before transmission.
        lead_requests = [unquote(unquote(item)) for item in self.collect if 'en=generate_lead' in item]
        self.assertTrue(lead_requests, 'Google tag did not construct a generate_lead collection request')
        self.assertFalse(any('en=inquiry_form_success' in item for item in self.collect), 'legacy data-layer object unexpectedly became a GA4 event')
        for parameter in ['tid=G-C12E3KZ0LD', f'ep.inquiry_type={inquiry_type}', 'ep.source_page=/products', 'ep.product_code=PDRN01']:
            self.assertTrue(any(parameter in request for request in lead_requests), parameter)
        for request in lead_requests:
            for sensitive in ['PRIVATE_NAME_SENTINEL','private@example.invalid','5551239876','PRIVATE_MESSAGE_SENTINEL','PRIVATE_EDITABLE_CODE']:
                self.assertNotIn(sensitive, request)
        self.page.reload()
        self.page.wait_for_timeout(500)
        leads = self.page.evaluate("Array.from(window.dataLayer || []).filter(x => x[0] === 'event' && x[1] === 'generate_lead').length")
        self.assertEqual(leads, 0)

    def test_project(self): self.check_event('start-project')
    def test_samples(self): self.check_event('samples')
    def test_customize(self): self.check_event('customize')
    def test_api_failure(self):
        self.status_code = 502
        self.payload = {'success': False}
        self.fill_form('start-project')
        self.page.locator('button[type="submit"]').click()
        self.page.locator('form p[role=alert]').wait_for()
        commands = self.page.evaluate("Array.from(window.dataLayer || []).filter(x => x[0] === 'event' && x[1] === 'generate_lead')")
        self.assertEqual(commands, [])
    def test_non_boolean_success(self):
        self.payload = {'success': 'true'}
        self.fill_form('start-project')
        self.page.locator('button[type="submit"]').click()
        self.page.locator('form p[role=alert]').wait_for()
        self.assertEqual(self.page.evaluate("Array.from(window.dataLayer || []).filter(x => x[0] === 'event' && x[1] === 'generate_lead')"), [])
    def test_analytics_error_does_not_break_success(self):
        self.fill_form('start-project')
        self.page.evaluate("() => { window.gtag = () => { throw new Error('test analytics failure') }; }")
        self.page.locator('button[type="submit"]').click()
        self.page.get_by_text('Your inquiry has been received.', exact=False).wait_for(timeout=10000)
        self.assertEqual(len(self.submissions), 1)

    def test_honeypot_does_not_count_as_lead(self):
        self.fill_form('start-project')
        self.page.locator('input[autocomplete="off"]').fill('bot', force=True)
        self.page.locator('button[type="submit"]').click()
        self.page.get_by_text('Your inquiry has been received.', exact=False).wait_for(timeout=10000)
        self.assertEqual(self.page.evaluate("Array.from(window.dataLayer || []).filter(x => x[0] === 'event' && x[1] === 'generate_lead').length"), 0)

    def test_b2b_product_prefill_does_not_invent_sku(self):
        self.page.goto(BASE + '/start-a-project?inquiryType=samples&product=ghk-cu-capsule-cream&productCode=FALSE-CODE', wait_until='domcontentloaded')
        self.assertEqual(self.page.get_by_label('Product / System Name').input_value(), 'GHK-Cu Capsule Cream')
        self.assertEqual(self.page.get_by_label('Product Code').input_value(), '')

    def test_editing_product_clears_trusted_association(self):
        self.fill_form('samples')
        self.page.get_by_label('Product / System Name').fill('A different product')
        self.page.locator('button[type="submit"]').click()
        self.page.get_by_text('Your inquiry has been received.', exact=False).wait_for(timeout=10000)
        params = self.page.evaluate("Array.from(window.dataLayer).find(x => x[0] === 'event' && x[1] === 'generate_lead')[2]")
        self.assertNotIn('product_id', params)
        self.assertNotIn('product_code', params)

    def test_edited_product_does_not_leak_into_submit_or_error(self):
        self.status_code = 502
        self.payload = {'success': False}
        self.fill_form('samples')
        self.page.get_by_label('Product / System Name').fill('A different product')
        self.page.locator('button[type="submit"]').click()
        self.page.locator('form p[role=alert]').wait_for()
        events = self.page.evaluate("Array.from(window.dataLayer || []).filter(x => ['inquiry_form_open','inquiry_form_submit','inquiry_form_error'].includes(x.event))")
        opened = next(x for x in events if x['event'] == 'inquiry_form_open')
        self.assertEqual(opened['product_code'], 'PDRN01')
        for event in events:
            if event['event'] in ('inquiry_form_submit', 'inquiry_form_error'):
                self.assertNotIn('product_code', event)
                self.assertNotIn('product_id', event)
        self.assertTrue(any(x['event'] == 'inquiry_form_submit' for x in events))
        self.assertTrue(any(x['event'] == 'inquiry_form_error' for x in events))

    def test_component_inquiry_prefills_name_and_source(self):
        self.page.goto(BASE + '/components/vials', wait_until='domcontentloaded')
        link = self.page.locator('a[href*="inquiryType=start-project"]').first
        href = link.get_attribute('href')
        self.assertIn('component=vials', href)
        self.assertIn('source=%2Fcomponents', href)
        self.assertNotIn('productName=', href)
        self.assertNotIn('productCode=', href)
        self.page.goto(BASE + href, wait_until='domcontentloaded')
        self.assertEqual(self.page.get_by_label('Product / Packaging Interest').input_value(), 'Vials')

if __name__ == '__main__': unittest.main(verbosity=2)



