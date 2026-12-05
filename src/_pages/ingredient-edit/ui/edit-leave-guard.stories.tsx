import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { runAppBackGuard } from "@/shared/lib/navigation-guard";

import { countItem, EDIT_FORM_ID, EditForm } from "./edit-form-decorator";
import { EditLeaveGuard } from "./edit-leave-guard";
import { IngredientEditCard } from "./ingredient-edit-card";

const leave = fn();

const meta = {
  title: "_pages/ingredient-edit/EditLeaveGuard",
  component: EditLeaveGuard,
  decorators: [
    (Story) => (
      <>
        <button
          type="button"
          onClick={() => {
            if (!runAppBackGuard(leave)) leave();
          }}
        >
          닫기
        </button>
        <EditForm initialValues={countItem}>
          <IngredientEditCard
            createdDate="2026-11-01"
            initialStorageType="REFRIGERATED"
            measureType="COUNT"
          />
          <Story />
        </EditForm>
      </>
    ),
  ],
  args: { formId: EDIT_FORM_ID, initialValues: countItem, isSaved: false },
  beforeEach: () => {
    leave.mockClear();
  },
} satisfies Meta<typeof EditLeaveGuard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const LeavesImmediatelyWithoutChanges: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "닫기" }));
    await expect(leave).toHaveBeenCalledOnce();
  },
};

export const ChangedAsksNotSaved: Story = {
  play: async ({ canvas }) => {
    await userEvent.selectOptions(
      canvas.getByRole("combobox", { name: "카테고리" }),
      "기타",
    );
    await userEvent.click(canvas.getByRole("button", { name: "닫기" }));

    const dialog = within(await within(document.body).findByRole("dialog"));
    await expect(dialog.getByText(/저장되지 않습니다/)).toBeVisible();
    await expect(leave).not.toHaveBeenCalled();
  },
};
