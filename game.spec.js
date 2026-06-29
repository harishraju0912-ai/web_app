import { test, expect } from '@playwright/test';

test.describe('Cosmic Memory Match Game', () => {
  
  test.beforeEach(async ({ page }) => {
    // Open the game in test mode so the cards are in a fixed order:
    // card-0 matches card-8, card-1 matches card-9, ..., card-7 matches card-15
    await page.goto('/?test=true');
  });

  test('should load the initial game board and stats', async ({ page }) => {
    // Check title
    await expect(page.locator('.title')).toHaveText('Cosmic Match');
    
    // Check stats initialized
    await expect(page.locator('#timer')).toHaveText('00:00');
    await expect(page.locator('#moves-count')).toHaveText('0');
    await expect(page.locator('#pairs-count')).toHaveText('0 / 8');

    // Check all 16 cards are present
    const cards = page.locator('.card');
    await expect(cards).toHaveCount(16);
  });

  test('should flip cards on click and start the timer', async ({ page }) => {
    const firstCard = page.locator('[data-testid="card-0"]');
    
    // Timer should be 00:00 initially
    await expect(page.locator('#timer')).toHaveText('00:00');

    // Click first card
    await firstCard.click();

    // Verify first card has flipped
    await expect(firstCard).toHaveClass(/flipped/);
    
    // Timer should start running (at least be > 00:00 after a short delay)
    await page.waitForTimeout(1100);
    const timerText = await page.locator('#timer').textContent();
    expect(timerText).not.toBe('00:00');
  });

  test('should flip cards back if they do not match', async ({ page }) => {
    const card0 = page.locator('[data-testid="card-0"]'); // Item A (e.g. 👾)
    const card1 = page.locator('[data-testid="card-1"]'); // Item B (e.g. 🚀)

    await card0.click();
    await card1.click();

    // Verify both are flipped initially
    await expect(card0).toHaveClass(/flipped/);
    await expect(card1).toHaveClass(/flipped/);

    // After mismatch timeout (1s + leeway), they should flip back
    await expect(card0).not.toHaveClass(/flipped/);
    await expect(card1).not.toHaveClass(/flipped/);

    // Moves count should increase to 1
    await expect(page.locator('#moves-count')).toHaveText('1');
  });

  test('should keep cards flipped and mark as matched if they match', async ({ page }) => {
    const card0 = page.locator('[data-testid="card-0"]'); // Item A
    const card8 = page.locator('[data-testid="card-8"]'); // Item A

    await card0.click();
    await card8.click();

    // Verify both remain flipped and marked as matched after match delay
    await expect(card0).toHaveClass(/matched/);
    await expect(card8).toHaveClass(/matched/);

    // Pairs found count should update
    await expect(page.locator('#pairs-count')).toHaveText('1 / 8');
    await expect(page.locator('#moves-count')).toHaveText('1');
  });

  test('should show victory modal when all pairs are matched', async ({ page }) => {
    // Successively match all 8 pairs (0-8, 1-9, 2-10, 3-11, 4-12, 5-13, 6-14, 7-15)
    for (let i = 0; i < 8; i++) {
      const cardA = page.locator(`[data-testid="card-${i}"]`);
      const cardB = page.locator(`[data-testid="card-${i + 8}"]`);
      await cardA.click();
      await cardB.click();
      // Wait for match animations to finish before clicking next pair
      await page.waitForTimeout(400);
    }

    // Verify the victory modal shows up
    const victoryModal = page.locator('[data-testid="victory-modal"]');
    await expect(victoryModal).toHaveClass(/active/);

    // Check if stats are in victory modal
    await expect(page.locator('#final-moves')).toHaveText('8');
    
    // Click Play Again and verify game restarts
    const playAgainBtn = page.locator('[data-testid="btn-play-again"]');
    await playAgainBtn.click();
    
    // Victory modal should close
    await expect(victoryModal).not.toHaveClass(/active/);
    await expect(page.locator('#moves-count')).toHaveText('0');
    await expect(page.locator('#pairs-count')).toHaveText('0 / 8');
  });
});
