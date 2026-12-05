import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { chartColors } from './palette'
import { useApp } from '../../state/context'

// SVG is always laid out left-to-right; RTL is applied by mirroring the axes.
const axisProps = { tick: { fill: chartColors.axis, fontSize: 12 }, tickLine: false, axisLine: false }

// Keeps Arabic labels in reading order inside the left-to-right SVG.
const axisLabel = (isRtl) => (text) => (isRtl ? `⁧${text}⁩` : text)

function ChartTooltip({ active, payload, label, formatValue, isRtl }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip" dir={isRtl ? 'rtl' : 'ltr'}>
      <strong>{label ?? payload[0].name}</strong>
      {payload.map((entry) => (
        <span key={entry.dataKey}>
          <i style={{ background: entry.payload.color ?? entry.color }} />
          {label !== undefined && entry.name}
          <b>{formatValue(entry.value)}</b>
        </span>
      ))}
    </div>
  )
}

function Frame({ height, label, children }) {
  return (
    <div className="chart-frame" dir="ltr" role="img" aria-label={label} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height }}>
        {children}
      </ResponsiveContainer>
    </div>
  )
}

/** Single-series trend. data: [{ label, value }] */
export function TrendChart({ data, name, formatValue, height = 260, color = chartColors.primary }) {
  const { isRtl, format, prefs } = useApp()
  const tooltip = <ChartTooltip formatValue={formatValue ?? format.number} isRtl={isRtl} />
  return (
    <Frame height={height} label={name}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid stroke={chartColors.grid} vertical={false} />
        <XAxis dataKey="label" tickFormatter={axisLabel(isRtl)} reversed={isRtl} minTickGap={18} {...axisProps} />
        <YAxis orientation={isRtl ? 'right' : 'left'} width={48} tickFormatter={format.compact} {...axisProps} />
        <Tooltip content={tooltip} />
        <Area
          type="monotone"
          dataKey="value"
          name={name}
          stroke={color}
          strokeWidth={2}
          fill={color}
          fillOpacity={0.1}
          activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive={!prefs.reduceMotion}
        />
      </AreaChart>
    </Frame>
  )
}

/** Grouped vertical bars. series: [{ key, name, color }] */
export function ColumnChart({ data, series, formatValue, height = 260, label }) {
  const { isRtl, format, prefs } = useApp()
  return (
    <Frame height={height} label={label}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }} barGap={2}>
        <CartesianGrid stroke={chartColors.grid} vertical={false} />
        <XAxis dataKey="label" tickFormatter={axisLabel(isRtl)} reversed={isRtl} minTickGap={12} {...axisProps} />
        <YAxis orientation={isRtl ? 'right' : 'left'} width={48} tickFormatter={format.compact} {...axisProps} />
        <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip formatValue={formatValue ?? format.number} isRtl={isRtl} />} />
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={!prefs.reduceMotion} />
        ))}
      </BarChart>
    </Frame>
  )
}

/** Horizontal ranking bars, for named categories. data: [{ label, value }] */
export function RankChart({ data, name, formatValue, color = chartColors.primary }) {
  const { isRtl, format, prefs } = useApp()
  const height = Math.max(160, data.length * 38 + 30)
  const shorten = (text) => axisLabel(isRtl)(text.length > 24 ? `${text.slice(0, 23)}…` : text)
  return (
    <Frame height={height} label={name}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 12 }}>
        <CartesianGrid stroke={chartColors.grid} horizontal={false} />
        <XAxis type="number" reversed={isRtl} tickFormatter={format.compact} {...axisProps} />
        <YAxis type="category" dataKey="label" orientation={isRtl ? 'right' : 'left'} width={160} tickFormatter={shorten} interval={0} {...axisProps} />
        <Tooltip cursor={{ fill: '#f1f4f9' }} content={<ChartTooltip formatValue={formatValue ?? format.number} isRtl={isRtl} />} />
        <Bar dataKey="value" name={name} fill={color} radius={isRtl ? [4, 0, 0, 4] : [0, 4, 4, 0]} barSize={16} isAnimationActive={!prefs.reduceMotion} />
      </BarChart>
    </Frame>
  )
}

/** Part-to-whole ring with a labelled total. data: [{ label, value, color }] */
export function DonutChart({ data, total, totalLabel, label }) {
  const { isRtl, format, prefs } = useApp()
  return (
    <div className="donut">
      <Frame height={200} label={label}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" innerRadius={66} outerRadius={92} paddingAngle={2} stroke="none" isAnimationActive={!prefs.reduceMotion}>
            {data.map((slice) => (
              <Cell key={slice.label} fill={slice.color} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip formatValue={format.number} isRtl={isRtl} />} />
        </PieChart>
      </Frame>
      <div className="donut-total">
        <strong>{format.number(total)}</strong>
        <span>{totalLabel}</span>
      </div>
    </div>
  )
}
