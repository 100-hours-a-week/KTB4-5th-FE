import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { DraftForm, pickToday } from "./draft-form-decorator";
import { IngredientDraftCard } from "./ingredient-draft-card";

const meta = {
  title: "widgets/ingredient-draft-form/IngredientDraftCard",
  component: IngredientDraftCard,
  decorators: [
    (Story) => (
      <DraftForm>
        <Story />
      </DraftForm>
    ),
  ],
  args: {
    index: 0,
    isExpanded: true,
    onToggle: fn(),
    onRemove: fn(),
  },
} satisfies Meta<typeof IngredientDraftCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WeightDecimalShowsHelper: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "무게" }), "-1.5");
    await expect(
      await canvas.findByText("1 이상 정수로 입력해주세요"),
    ).toBeVisible();
  },
};

function quantityHelperStory(input: string, message: string): Story {
  return {
    play: async ({ canvas }) => {
      await userEvent.type(
        canvas.getByRole("textbox", { name: "수량" }),
        input,
      );
      await expect(await canvas.findByText(message)).toBeVisible();
    },
  };
}

export const QuantityDecimalShowsHelper = quantityHelperStory(
  "-1.5",
  "1 이상 정수로 입력해주세요",
);
export const QuantityZeroShowsHelper = quantityHelperStory(
  "0",
  "1 이상 정수로 입력해주세요",
);
export const QuantityOverMaxShowsHelper = quantityHelperStory(
  "150",
  "100개까지 입력할 수 있어요",
);

export const NameClearedShowsHelper: Story = {
  play: async ({ canvas }) => {
    const name = canvas.getByRole("textbox", { name: /이름/ });
    await userEvent.type(name, "우유");
    await userEvent.clear(name);
    await expect(
      await canvas.findByText("재료 이름을 입력해주세요"),
    ).toBeVisible();
  },
};

export const QuantityAndWeightEmptyShowsHelper: Story = {
  play: async ({ canvas }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: /카테고리/ }),
      "유제품",
    );
    await userEvent.type(canvas.getByRole("textbox", { name: /이름/ }), "우유");
    await pickToday(userEvent, canvas, within(document.body));
    await userEvent.type(
      canvas.getByRole("textbox", { name: "수량" }),
      "1{backspace}",
    );
    await expect(
      await canvas.findByText("수량 또는 무게를 입력해주세요"),
    ).toBeVisible();
  },
};

export const QuantityLocksWeight: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "수량" }), "2");
    await expect(canvas.getByRole("textbox", { name: "무게" })).toBeDisabled();
  },
};

export const WeightLocksQuantity: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "무게" }), "500");
    await expect(canvas.getByRole("textbox", { name: "수량" })).toBeDisabled();
  },
};
