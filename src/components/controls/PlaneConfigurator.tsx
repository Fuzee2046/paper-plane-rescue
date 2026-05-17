import { memo } from "react";
import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters, PlanePreset } from "@/src/types/plane";
import type { CalibrationHint, SimulationResult } from "@/src/types/simulation";

interface PlaneConfiguratorProps {
  mission: MissionConfig;
  value: PlaneParameters;
  presets: PlanePreset[];
  selectedPresetId: string;
  previewResult: SimulationResult;
  calibrationHint: CalibrationHint;
  onPresetSelect: (presetId: string) => void;
  onChange: (nextValue: PlaneParameters) => void;
}

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}

const SliderField = memo(function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = "",
  onChange,
}: SliderFieldProps) {
  return (
    <label className="control-field">
      <div className="control-row">
        <span>{label}</span>
        <strong>
          {value}
          {suffix}
        </strong>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
});

export const PlaneConfigurator = memo(function PlaneConfigurator({
  mission,
  value,
  presets,
  selectedPresetId,
  previewResult,
  calibrationHint,
  onPresetSelect,
  onChange,
}: PlaneConfiguratorProps) {
  const updateField = <K extends keyof PlaneParameters>(field: K, fieldValue: PlaneParameters[K]) => {
    onChange({
      ...value,
      [field]: fieldValue,
    });
  };

  const lateralRatio = Math.max(
    6,
    Math.min(94, 50 + (previewResult.driftOffset / Math.max(mission.targetRadius * 2, 10)) * 34),
  );
  const distanceRatio = Math.max(6, Math.min(94, 50 + (previewResult.distanceOffset / 14) * 34));

  return (
    <section className="panel">
      <div className="panel-header">
        <p className="panel-kicker">纸飞机设计台</p>
        <h2>任务参数调校</h2>
      </div>

      <div className="detail-block">
        <h3>选择模板</h3>
        <div className="preset-list">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={preset.id === selectedPresetId ? "preset-chip active" : "preset-chip"}
              onClick={() => onPresetSelect(preset.id)}
            >
              <span>{preset.name}</span>
              <small>{preset.description}</small>
            </button>
          ))}
        </div>
      </div>

      <SliderField
        label="机翼面积"
        value={value.wingArea}
        min={40}
        max={75}
        suffix="%"
        onChange={(nextValue) => updateField("wingArea", nextValue)}
      />
      <SliderField
        label="重心位置"
        value={value.centerOfMass}
        min={35}
        max={60}
        suffix="%"
        onChange={(nextValue) => updateField("centerOfMass", nextValue)}
      />
      <SliderField
        label="折叠角度"
        value={value.foldAngle}
        min={20}
        max={45}
        suffix="°"
        onChange={(nextValue) => updateField("foldAngle", nextValue)}
      />
      <SliderField
        label="投掷力度"
        value={value.throwPower}
        min={30}
        max={95}
        suffix="%"
        onChange={(nextValue) => updateField("throwPower", nextValue)}
      />
      <SliderField
        label="投掷角度"
        value={value.throwAngle}
        min={10}
        max={35}
        suffix="°"
        onChange={(nextValue) => updateField("throwAngle", nextValue)}
      />
      <SliderField
        label="侧向修正"
        value={value.lateralTrim}
        min={-12}
        max={12}
        suffix={value.lateralTrim === 0 ? "" : value.lateralTrim > 0 ? " 右" : " 左"}
        onChange={(nextValue) => updateField("lateralTrim", nextValue)}
      />

      <label className="control-field">
        <div className="control-row">
          <span>翼尖形状</span>
          <strong>
            {value.wingtipShape === "classic"
              ? "经典翼尖"
              : value.wingtipShape === "split"
                ? "分叉翼尖"
                : "上反翼尖"}
          </strong>
        </div>
        <select
          value={value.wingtipShape}
          onChange={(event) => updateField("wingtipShape", event.target.value as PlaneParameters["wingtipShape"])}
        >
          <option value="classic">经典翼尖</option>
          <option value="split">分叉翼尖</option>
          <option value="upturned">上反翼尖</option>
        </select>
      </label>

      <div className="detail-block">
        <h3>实时落点预测</h3>
        <div className="tuning-stat-grid">
          <div className="tuning-stat-card">
            <span>横向预测</span>
            <strong>
              {previewResult.driftDirection === "center"
                ? "中心附近"
                : `目标${previewResult.driftDirection === "right" ? "右侧" : "左侧"} ${Math.abs(previewResult.driftOffset).toFixed(1)} 米`}
            </strong>
          </div>
          <div className="tuning-stat-card">
            <span>距离偏差</span>
            <strong>
              {previewResult.distanceOffset > 0
                ? `远 ${previewResult.distanceOffset.toFixed(1)} 米`
                : `短 ${Math.abs(previewResult.distanceOffset).toFixed(1)} 米`}
            </strong>
          </div>
          <div className="tuning-stat-card">
            <span>目标命中率</span>
            <strong>{previewResult.targetHit ? "已进入目标圈" : "仍需收敛"}</strong>
          </div>
        </div>

        <div className="tuning-meter-group">
          <div className="tuning-meter">
            <div className="tuning-meter-header">
              <span>横向落点</span>
              <small>左侧修正 ← 目标中心 → 右侧偏移</small>
            </div>
            <div className="tuning-meter-track">
              <span className="tuning-meter-target" />
              <span className="tuning-meter-marker" style={{ left: `${lateralRatio}%` }} />
            </div>
          </div>

          <div className="tuning-meter">
            <div className="tuning-meter-header">
              <span>距离收敛</span>
              <small>距离不足 ← 目标距离 → 距离过长</small>
            </div>
            <div className="tuning-meter-track">
              <span className="tuning-meter-target" />
              <span className="tuning-meter-marker distance" style={{ left: `${distanceRatio}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className={`detail-block calibration-card ${calibrationHint.severity}`}>
        <h3>自动校准建议</h3>
        <p>{calibrationHint.detail}</p>
        <ul className="bullet-list">
          <li>{calibrationHint.title}</li>
          {calibrationHint.actions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
});
