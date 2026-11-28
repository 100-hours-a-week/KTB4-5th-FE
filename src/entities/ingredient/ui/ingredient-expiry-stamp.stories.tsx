import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { IngredientExpiryStamp } from "./ingredient-expiry-stamp";

const meta = {
  title: "entities/ingredient/IngredientExpiryStamp",
  component: IngredientExpiryStamp,
} satisfies Meta<typeof IngredientExpiryStamp>;

export default meta;

type Story = StoryObj<typeof meta>;

export const PlentyAtBoundary: Story = {
  args: { status: "NORMAL", daysUntilExpiration: 4 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("여유")).toBeVisible();
    await expect(canvas.getByText("D-4")).toBeVisible();
  },
};

export const ExpiringSoonAtBoundary: Story = {
  args: { status: "EXPIRING_SOON", daysUntilExpiration: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("임박")).toBeVisible();
    await expect(canvas.getByText("D-3")).toBeVisible();
  },
};

export const ExpiringToday: Story = {
  args: { status: "EXPIRING_SOON", daysUntilExpiration: 0 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("임박")).toBeVisible();
    await expect(canvas.getByText("오늘까지")).toBeVisible();
  },
};

export const ExpiredOneDay: Story = {
  args: { status: "EXPIRED", daysUntilExpiration: -1 },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("만료")).toBeVisible();
    await expect(canvasElement.textContent).toMatch(/1/);
    await expect(canvasElement.textContent).not.toMatch(/D-/);
  },
};
