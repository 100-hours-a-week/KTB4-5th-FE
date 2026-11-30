import { zodResolver } from "@hookform/resolvers/zod";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { expect, fn, userEvent } from "storybook/test";

import {
  createEmptyDraft,
  ingredientDraftFormSchema,
  type IngredientDraftFormInput,
  type IngredientDraftFormValues,
} from "../model/ingredient-draft-form-schema";
import { IngredientDraftCard } from "./ingredient-draft-card";

function DraftForm({ children }: { children: ReactNode }) {
  const form = useForm<
    IngredientDraftFormInput,
    unknown,
    IngredientDraftFormValues
  >({
    resolver: zodResolver(ingredientDraftFormSchema),
    mode: "onChange",
    defaultValues: { drafts: [createEmptyDraft()] },
  });
  return <FormProvider {...form}>{children}</FormProvider>;
}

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
