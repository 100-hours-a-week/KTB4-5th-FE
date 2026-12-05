import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { formatIsoDate } from "@/shared/lib/date";

import {
  countItem,
  EditForm,
  expiredItem,
  weightItem,
} from "./edit-form-decorator";
import { IngredientEditCard } from "./ingredient-edit-card";

const meta = {
  title: "_pages/ingredient-edit/IngredientEditCard",
  component: IngredientEditCard,
  parameters: { initialValues: countItem },
  decorators: [
    (Story, { parameters }) => (
      <EditForm initialValues={parameters.initialValues}>
        <Story />
      </EditForm>
    ),
  ],
  args: {
    createdDate: "2026-11-01",
    initialStorageType: "REFRIGERATED",
    measureType: "COUNT",
  },
} satisfies Meta<typeof IngredientEditCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NameClearedShowsLengthHelper: Story = {
  play: async ({ canvas }) => {
    await userEvent.clear(canvas.getByRole("textbox", { name: "재료 이름" }));
    await expect(
      await canvas.findByText("1~10자로 입력해주세요"),
    ).toBeVisible();
  },
};

export const RefrigeratedToFrozenWarns: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "냉동" }));
    await expect(
      await canvas.findByText(
        "냉장에서 냉동으로 변경 시 유통기간이 정확하지 않을 수 있습니다.",
      ),
    ).toBeVisible();
  },
};

export const QuantityOverMaxShowsHelper: Story = {
  play: async ({ canvas }) => {
    const quantity = canvas.getByRole("textbox", { name: "수량" });
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "150");
    await expect(
      await canvas.findByText("100개까지 입력할 수 있어요"),
    ).toBeVisible();
  },
};

export const QuantityZeroNotAllowed: Story = {
  play: async ({ canvas }) => {
    const quantity = canvas.getByRole("textbox", { name: "수량" });
    await userEvent.clear(quantity);
    await userEvent.type(quantity, "0");
    await expect(
      await canvas.findByText("1 이상 정수로 입력해주세요"),
    ).toBeVisible();
  },
};

export const QuantityUnitFixed: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("개")).toBeVisible();
  },
};

export const WeightOverMaxShowsHelper: Story = {
  parameters: { initialValues: weightItem },
  args: { measureType: "WEIGHT" },
  play: async ({ canvas }) => {
    const weight = canvas.getByRole("textbox", { name: "무게·부피" });
    await userEvent.clear(weight);
    await userEvent.type(weight, "50001");
    await expect(await canvas.findByText(/50,000 이하/)).toBeVisible();
  },
};

export const ExpiredItemKeepsPastDate: Story = {
  parameters: { initialValues: expiredItem },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(formatIsoDate(expiredItem.expirationDate)),
    ).toBeVisible();
  },
};

export const CreatedDateReadOnly: Story = {
  play: async ({ canvas }) => {
    const created = canvas.queryByDisplayValue(formatIsoDate("2026-11-01"));
    if (created) {
      await expect(created).toBeDisabled();
    } else {
      await expect(canvas.getByText(formatIsoDate("2026-11-01"))).toBeVisible();
      await expect(
        canvas.queryByRole("textbox", { name: /등록일/ }),
      ).not.toBeInTheDocument();
    }
  },
};
