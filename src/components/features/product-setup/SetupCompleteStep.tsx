import { useNavigate } from "react-router-dom";
import { Card, Button, Tag, Result } from "antd";
import { CheckCircleFilled, RocketOutlined, KeyOutlined, SettingOutlined, AppstoreOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { ROUTES } from "@/constants";
import type { ProductSetupDraft, ProjectInfo, FeatureNode } from "@/features/product-setup/types/productSetup.types";

interface SetupCompleteStepProps {
  draft: ProductSetupDraft;
  projects: ProjectInfo[];
  features: FeatureNode[];
  onComplete: () => Promise<void>;
}

export function SetupCompleteStep({ draft, projects, features, onComplete }: SetupCompleteStepProps) {
  const navigate = useNavigate();

  const handleOpenLogExplorer = async () => {
    await onComplete();
    navigate(`${ROUTES.LOGS_EXPLORE}?product=${encodeURIComponent(draft.product_code)}&environment=DEV`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      <Card className="border-zinc-200 shadow-md rounded-xl text-center p-6">
        <Result
          icon={<CheckCircleFilled className="text-6xl text-emerald-500" />}
          title={<h2 className="text-2xl font-extrabold text-zinc-900">Product Setup Completed!</h2>}
          subTitle={
            <p className="text-sm text-zinc-600 max-w-md mx-auto mt-1">
              Your Product <strong className="text-zinc-900">{draft.product_name} ({draft.product_code})</strong> is fully configured and actively receiving logs.
            </p>
          }
        />

        {/* Success Summary Table */}
        <div className="max-w-xl mx-auto bg-zinc-50 border border-zinc-200 rounded-lg p-4 my-6 text-left space-y-2 text-sm">
          <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
            <span className="text-zinc-500 font-medium">Product:</span>
            <span className="font-bold text-zinc-900">{draft.product_name} <Tag className="font-mono ml-1">{draft.product_code}</Tag></span>
          </div>

          <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
            <span className="text-zinc-500 font-medium">Projects Configured:</span>
            <span className="font-semibold text-zinc-900">{projects.length} Projects</span>
          </div>

          <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
            <span className="text-zinc-500 font-medium">Features & Sub-features:</span>
            <span className="font-semibold text-zinc-900">{features.length} Nodes</span>
          </div>

          <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
            <span className="text-zinc-500 font-medium">Environments:</span>
            <div className="flex gap-1">
              <Tag color="blue" className="font-mono">DEV</Tag>
              <Tag color="green" className="font-mono">PROD</Tag>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2">
            <span className="text-zinc-500 font-medium">Connection Status:</span>
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
              <CheckCircleFilled className="text-xs" /> Active
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-zinc-500 font-medium">First Log Verification:</span>
            <span className="font-semibold text-emerald-700">Received & Indexed</span>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="space-y-3">
          <Button
            type="primary"
            size="large"
            icon={<RocketOutlined />}
            onClick={handleOpenLogExplorer}
            className="w-full sm:w-auto px-8 h-12 bg-zinc-900 hover:bg-zinc-800 font-semibold text-base rounded-lg shadow-sm"
          >
            Open Log Explorer <ArrowRightOutlined />
          </Button>

          {/* Secondary Actions */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4 border-t border-zinc-200">
            <Button size="small" icon={<KeyOutlined />}>
              Generate Production API Key
            </Button>
            <Button size="small" icon={<SettingOutlined />}>
              Manage Product
            </Button>
            <Button size="small" icon={<AppstoreOutlined />}>
              Add More Features
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
