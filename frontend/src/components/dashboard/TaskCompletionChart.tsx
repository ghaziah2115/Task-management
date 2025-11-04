'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface TaskCompletionChartProps {
  tasks: any[]
}

export default function TaskCompletionChart({ tasks }: TaskCompletionChartProps) {
  const data = [
    { name: 'Pending', value: tasks.filter(t => t.status === 'PENDING').length, color: '#F59E0B' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'IN_PROGRESS').length, color: '#3B82F6' },
    { name: 'Completed', value: tasks.filter(t => t.status === 'COMPLETED').length, color: '#10B981' },
  ]

  const COLORS = ['#F59E0B', '#3B82F6', '#10B981']

  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Task Distribution</h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {data.map((item, index) => (
          <div key={item.name} className="p-2 rounded-lg" style={{ backgroundColor: `${item.color}15` }}>
            <div className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</div>
            <div className="text-xs text-gray-600">{item.name}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

