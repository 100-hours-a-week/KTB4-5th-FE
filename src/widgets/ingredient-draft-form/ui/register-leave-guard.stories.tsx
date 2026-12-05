import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { runAppBackGuard } from "@/shared/lib/navigation-guard";

import { DraftForm } from "./draft-form-decorator";
import { IngredientDraftCard } from "./ingredient-draft-card";
import { RegisterLeaveGuard } from "./register-leave-guard";

const leave = fn();

const meta = {
  title: "widgets/ingredient-draft-form/RegisterLeaveGuard",
  component: RegisterLeaveGuard,
  decorators: [
    (Story) => (
      <DraftForm>
        <button
          type="button"
          onClick={() => {
            if (!runAppBackGuard(leave)) leave();
          }}
        >
          닫기
        </button>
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
  args: { formId: "register-form", isRegistered: false },
  beforeEach: () => {
    leave.mockClear();
  },
} satisfies Meta<typeof RegisterLeaveGuard>;

export default meta;

type Story = StoryObj<typeof meta>;

const body = () => within(document.body);

export const LeavesImmediatelyWithoutInput: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "닫기" }));
    await expect(leave).toHaveBeenCalledOnce();
    await expect(body().queryByRole("dialog")).not.toBeInTheDocument();
  },
};

export const AsksBeforeLeavingWithInput: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: /이름/ }), "우유");
    await userEvent.click(canvas.getByRole("button", { name: "닫기" }));

    const dialog = within(await body().findByRole("dialog"));
    await expect(dialog.getByText(/사라/)).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "계속 작성" }),
    ).toBeVisible();
    await expect(dialog.getByRole("button", { name: "나가기" })).toBeVisible();
    await expect(leave).not.toHaveBeenCalled();
  },
};

export const ContinueKeepsInputAndFocus: Story = {
  play: async ({ canvas }) => {
    const name = canvas.getByRole("textbox", { name: /이름/ });
    await userEvent.type(name, "우유");
    await userEvent.click(canvas.getByRole("button", { name: "닫기" }));
    const dialog = within(await body().findByRole("dialog"));

    await userEvent.click(dialog.getByRole("button", { name: "계속 작성" }));

    await waitFor(() =>
      expect(body().queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await expect(name).toHaveValue("우유");
    await expect(leave).not.toHaveBeenCalled();
    await waitFor(() => expect(name).toHaveFocus());
  },
};

export const LeaveDiscardsInput: Story = {
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: /이름/ }), "우유");
    await userEvent.click(canvas.getByRole("button", { name: "닫기" }));
    const dialog = within(await body().findByRole("dialog"));

    await userEvent.click(dialog.getByRole("button", { name: "나가기" }));

    await expect(leave).toHaveBeenCalledOnce();
  },
};

export const RegisteredLeavesWithoutAsking: Story = {
  args: { isRegistered: true },
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: /이름/ }), "우유");
    await userEvent.click(canvas.getByRole("button", { name: "닫기" }));
    await expect(leave).toHaveBeenCalledOnce();
  },
};
