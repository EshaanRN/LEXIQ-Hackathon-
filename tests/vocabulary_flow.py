"""Signed-in smoke test. Run after preparing a disposable test-account session."""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def main():
    fixture = Path('/tmp/browser/vocabulary-smoke.txt')
    fixture.parent.mkdir(parents=True, exist_ok=True)
    fixture.write_text('Opportunity cost: the value of the best alternative forgone.')
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto('http://localhost:8080/lists/new')
        await page.get_by_label('Import class document').wait_for(state='attached', timeout=30000)
        await page.get_by_label('Import class document').set_input_files(str(fixture))
        await page.wait_for_function('document.querySelector("textarea")?.value.includes("Opportunity cost")')
        assert await page.get_by_role('button', name='Create cards with AI', exact=True).is_enabled()
        await page.get_by_role('button', name='Add a card manually').click()
        await page.get_by_label('List name', exact=True).fill('Vocabulary smoke test')
        for label, value in {
            'Term': 'Opportunity cost', 'Part of speech': 'term',
            'Definition': 'The value of the best alternative forgone when making a choice.',
            'Simple meaning': 'What you give up when choosing something.',
            'Example': 'Studying instead of working gives up wages.',
            'Memory tip': 'Every yes means a no to another option.',
        }.items():
            await page.get_by_label(label, exact=True).fill(value)
        await page.get_by_role('button', name='Save list', exact=True).click()
        await page.get_by_role('button', name='Reveal meaning', exact=True).click()
        await page.get_by_role('button', name='Got it', exact=True).click()
        await page.get_by_role('button', name='Study again', exact=True).wait_for()
        await page.get_by_role('link', name='Back to my lists', exact=True).click()
        article = page.locator('article').filter(has=page.get_by_role('heading', name='Vocabulary smoke test', exact=True))
        assert '1 remembered' in await article.inner_text()
        await page.reload()
        await article.wait_for()
        assert '1 remembered' in await article.inner_text()
        await page.goto('http://localhost:8080/custom-test')
        await page.get_by_placeholder('Search Lexiq words…').wait_for()
        assert await page.get_by_placeholder('Search Lexiq words…').is_enabled()
        await page.goto('http://localhost:8080/sat-practice')
        await page.get_by_role('heading', name='SAT Practice', exact=True).wait_for()
        assert await page.get_by_role('button', name='Generate SAT Practice', exact=True).count() == 1
        await page.goto('http://localhost:8080/lists')
        await article.wait_for()
        page.once('dialog', lambda dialog: dialog.accept())
        await article.get_by_role('button', name='Delete Vocabulary smoke test', exact=True).click()
        await article.wait_for(state='detached')
        await browser.close()
        print('Document reading, free creation, saved study progress, and free practice access passed.')


asyncio.run(main())