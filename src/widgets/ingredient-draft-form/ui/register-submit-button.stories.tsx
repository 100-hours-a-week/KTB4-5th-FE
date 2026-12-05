import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { DraftForm, emptyCapacity, pickToday } from "./draft-form-decorator";
import { IngredientDraftCard } from "./ingredient-draft-card";
import { RegisterSubmitButton } from "./register-submit-button";

const meta = {
  title: "widgets/ingredient-draft-form/RegisterSubmitButton",
  component: RegisterSubmitButton,
  decorators: [
    (Story) => (
      <DraftForm>
        <form id="register-form">
          <IngredientDraftCard
            index={0}
            isExpanded
            onToggle={fn()}
            onRemove={fn()}
          />
        </form>
        <Story />
      </DraftForm>
    ),
  ],
  args: {
    formId: "register-form",
    capacity: emptyCapacity,
    isSubmitting: false,
  },
} satisfies Meta<typeof RegisterSubmitButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const submitButton = /등록/;

export const DisabledWhenEmpty: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: submitButton }),
    ).toBeDisabled();
  },
};

export const EnabledOnlyAfterCategoryChosen: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: /이름/ }), "우유");
    await userEvent.type(canvas.getByRole("textbox", { name: "수량" }), "2");
    await pickToday(userEvent, canvas, within(document.body));
    const button = canvas.getByRole("button", { name: submitButton });
    await expect(button).toBeDisabled();

    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: /카테고리/ }),
      "유제품",
    );
    await expect(button).toBeEnabled();
  },
};

export const WeightWithoutQuantityCanRegister: Story = {
  play: async ({ canvas }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: /카테고리/ }),
      "기타",
    );
    await userEvent.type(canvas.getByRole("textbox", { name: /이름/ }), "쌀");
    await userEvent.type(canvas.getByRole("textbox", { name: "무게" }), "500");
    await pickToday(userEvent, canvas, within(document.body));
    await expect(
      canvas.getByRole("button", { name: submitButton }),
    ).toBeEnabled();
  },
};

export const LoadingBlocksDoubleTap: Story = {
  args: { isSubmitting: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /로딩 중/ });
    await expect(button).toBeDisabled();
  },
};
