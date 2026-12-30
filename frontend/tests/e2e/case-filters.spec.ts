import { expect, test } from '@playwright/test';
import { collectErrors, openRoute } from './app';

test('filters by website format across roles and keeps the selection after visiting a case', async ({ page }) => {
    const errors = collectErrors(page);

    await openRoute(page, '/cases/');
    const filters = page.getByRole('group', { name: 'Фильтр кейсов по категориям' });
    const groups = page.getByRole('main').getByRole('region');
    const cards = groups.getByRole('link');
    const total = await cards.count();

    await filters.getByText('Корпоративные сайты').click();
    await expect(groups).toHaveCount(2);
    await expect(cards).toHaveCount(9);
    await expect(cards.filter({ hasText: /Chillbase|Заграница|Октябрь/ })).toHaveCount(3);
    await expect(cards.filter({ hasText: /Vileda|Composit/ })).toHaveCount(0);

    await filters.getByRole('radio', { name: 'Корпоративные сайты' }).press('ArrowRight');
    await expect(filters.getByRole('radio', { name: 'Лендинги' })).toBeChecked();
    await expect(groups).toHaveCount(1);
    await expect(cards).toHaveCount(1);
    await expect(cards).toHaveAttribute('href', '/cases/sibfarm/');
    await cards.click();
    await expect(page).toHaveURL('/cases/sibfarm/');
    await page.getByRole('link', { name: /Назад/ }).click();
    await expect(filters.getByRole('radio', { name: 'Лендинги' })).toBeChecked();
    await expect(cards).toHaveCount(1);

    await filters.getByText('Интернет-магазины').click();
    await expect(groups).toHaveCount(2);
    await expect(cards).toHaveCount(2);
    await expect(cards.filter({ hasText: 'Vileda Professional' })).toHaveAttribute('href', '/cases/vileda/');
    await expect(cards.filter({ hasText: 'Composit' })).toHaveAttribute('href', '/cases/composit/');

    await filters.getByText('Все', { exact: true }).click();
    await expect(cards).toHaveCount(total);
    expect(errors).toEqual([]);
});

test('switches between formats and existing categories on mobile in English', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openRoute(page, '/en/cases/');
    const filters = page.getByRole('group', { name: 'Filter cases by category' });
    const cards = page.getByRole('main').getByRole('region').getByRole('link');

    await filters.getByText('Landing pages').click();
    await expect(cards).toHaveAttribute('href', '/en/cases/sibfarm/');
    await filters.getByText('Corporate websites').click();
    await expect(cards).toHaveCount(9);
    await filters.getByText('Online stores').click();
    await expect(cards).toHaveCount(2);
    await expect(cards.filter({ hasText: /Vileda|Composit/ })).toHaveCount(2);
    await filters.getByText('Telegram Mini Apps').click();
    await expect(cards).toHaveCount(2);
    await filters.getByText('Full implementation').click();
    await expect(cards).toHaveCount(5);
    await expect(cards.filter({ hasText: /SOMA|Trenlog/i })).toHaveCount(2);
    await expect(cards.filter({ hasText: 'TNF' })).toHaveAttribute('href', '/en/cases/tnf/');
    await filters.getByText('Key implementation').click();
    await expect(cards.filter({ hasText: 'TNF' })).toHaveCount(0);
});
