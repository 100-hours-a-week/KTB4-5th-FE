import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { countItem, EDIT_FORM_ID, EditForm } from "./edit-form-decorator";
import { EditSubmitButton } from "./edit-submit-button";
import { IngredientEditCard } from "./ingredient-edit-card";

const meta = {
  title: "_pages/ingredient-edit/EditSubmitButton",
  component: EditSubmitButton,
  decorators: [
    (Story) => (
      <EditForm initialValues={countItem}>
        <IngredientEditCard
          createdDate="2026-11-01"
          initialStorageType="REFRIGERATED"
          measureType="COUNT"
        />
        <Story />
      </EditForm>
    ),
  ],
  args: {
    formId: EDIT_FORM_ID,
    initialValues: countItem,
    isSubmitting: false,
  },
} satisfies Meta<typeof EditSubmitButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const saveButton = /저장/;

export const DisabledWithoutChanges: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: saveButton }),
    ).toBeDisabled();
  },
};

export const CategoryOnlyChangeEnables: Story = {
  play: async ({ canvas }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: "카테고리" }),
      "기타",
    );
    await expect(
      canvas.getByRole("button", { name: saveButton }),
    ).toBeEnabled();
  },
};

export const InvalidValueDisables: Story = {
  play: async ({ canvas }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: "카테고리" }),
      "기타",
    );
    await userEvent.clear(canvas.getByRole("textbox", { name: "재료 이름" }));
    await expect(
      canvas.getByRole("button", { name: saveButton }),
    ).toBeDisabled();
  },
};

export const LoadingBlocksDoubleTap: Story = {
  args: { isSubmitting: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /로딩 중/ }),
    ).toBeDisabled();
  },
};
