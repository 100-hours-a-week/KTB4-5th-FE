import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { getTodayInSeoul } from "@/shared/lib/seoul-date";

import { IngredientExpirationDateInput } from "./ingredient-expiration-date-input";

const meta = {
  title: "features/select-expiration-date/IngredientExpirationDateInput",
  component: IngredientExpirationDateInput,
  args: {
    id: "expirationDate",
    labelId: "expirationDate-label",
    value: "",
    describedBy: "expirationDate-helper",
    invalid: false,
    inputRef: null,
    onValueChange: fn(),
    onBlur: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <IngredientExpirationDateInput
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IngredientExpirationDateInput>;

export default meta;

type Story = StoryObj<typeof meta>;

const today = getTodayInSeoul();
const [year, month, day] = today.split("-").map(Number);
const dayLabel = (d: number) => new RegExp(`${month}월 ${d}일`);
const previousMonthButton = /이전|previous/i;
const nextMonthButton = /다음|next/i;

async function openCalendar(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole("button", { name: /기한 선택/ }));
  return within(await within(document.body).findByRole("dialog"));
}

export const EmptyShowsPlaceholderWithoutTyping: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("기한 선택")).toBeVisible();
    await expect(canvas.queryByRole("textbox")).not.toBeInTheDocument();
  },
};

export const CalendarBlocksPastDates: Story = {
  play: async ({ canvasElement }) => {
    const sheet = await openCalendar(canvasElement);
    await expect(sheet.getByText(`${year}년 ${month}월`)).toBeVisible();
    const previous = sheet.getByRole("button", { name: previousMonthButton });
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(previous);
    await expect(sheet.getByText(`${year}년 ${month}월`)).toBeVisible();
    await expect(sheet.getByText(/지난 날짜는 선택할 수 없어요/)).toBeVisible();
    await expect(
      sheet.getByRole("button", { name: dayLabel(day) }),
    ).toBeEnabled();
    if (day > 1) {
      await expect(
        sheet.getByRole("button", { name: dayLabel(day - 1) }),
      ).toBeDisabled();
    }
  },
};

export const SelectTodayFillsField: Story = {
  play: async ({ args, canvas, canvasElement }) => {
    const sheet = await openCalendar(canvasElement);
    await userEvent.click(sheet.getByRole("button", { name: dayLabel(day) }));

    await expect(args.onValueChange).toHaveBeenCalledWith(today);
    await waitFor(() =>
      expect(
        within(document.body).queryByRole("dialog"),
      ).not.toBeInTheDocument(),
    );
    await expect(canvas.getByText(today.replaceAll("-", "."))).toBeVisible();
  },
};

export const CannotMoveBeyondFourYears: Story = {
  play: async ({ canvasElement }) => {
    const sheet = await openCalendar(canvasElement);
    const next = sheet.getByRole("button", { name: nextMonthButton });
    let moves = 0;
    while (next.getAttribute("aria-disabled") !== "true" && moves < 60) {
      await userEvent.click(next);
      moves += 1;
    }
    await expect(moves).toBe(48);
    await expect(sheet.getByText(`${year + 4}년 ${month}월`)).toBeVisible();
  },
};
