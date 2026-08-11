import { Button, Tooltip } from "antd";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  SaveOutlined,
} from "@ant-design/icons";

interface SetupNavigationProps {
  currentStepIndex: number; // 0..6
  canContinue: boolean;
  disabledReason?: string;
  isSubmitting?: boolean;
  onBack: () => void;
  onSaveDraft?: () => void;
  onContinue: () => void;
  continueText?: string;
}

export function SetupNavigation({
  currentStepIndex,
  canContinue,
  disabledReason,
  isSubmitting = false,
  onBack,
  onSaveDraft,
  onContinue,
  continueText = "Continue",
}: SetupNavigationProps) {
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === 6;

  if (isLastStep) return null;

  return (
    <div className="flex items-center justify-end border-t border-zinc-100 pt-5 mt-6 gap-3">
      {!isFirstStep && (
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={onBack}
          disabled={isSubmitting}
          className="border-zinc-300 hover:border-zinc-900"
        >
          Previous
        </Button>
      )}

      <div className="flex items-center gap-3">
        {onSaveDraft && (
          <Button
            icon={<SaveOutlined />}
            onClick={onSaveDraft}
            loading={isSubmitting}
            className="border-zinc-300 hover:border-zinc-900"
            disabled
          >
            Save Draft
          </Button>
        )}

        {canContinue ? (
          <Button
            type="primary"
            onClick={onContinue}
            loading={isSubmitting}
            className="bg-zinc-900 hover:bg-zinc-800 text-white font-medium"
          >
            {continueText} <ArrowRightOutlined />
          </Button>
        ) : (
          <Tooltip
            title={
              disabledReason ||
              "Please complete all required fields before continuing"
            }
          >
            <span>
              <Button
                type="primary"
                disabled
                className="bg-zinc-200 text-zinc-400 border-zinc-200 font-medium"
              >
                {continueText} <ArrowRightOutlined />
              </Button>
            </span>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
