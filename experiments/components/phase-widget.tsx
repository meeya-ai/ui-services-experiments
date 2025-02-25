"use client"

import React from "react"
import { ChevronDown, ChevronUp, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Field {
  id: string
  key: string
  value: string
}

interface PhaseWidgetProps {
  title: string
  status: "pending" | "in_progress" | "complete"
  fields: Field[]
  onFieldsChange: (operation: "add" | "remove" | "update", field: Field) => void
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export function PhaseWidget({
  title,
  status,
  fields,
  onFieldsChange,
  isCollapsed,
  onToggleCollapse,
}: PhaseWidgetProps) {
  const [newFieldKey, setNewFieldKey] = React.useState("")

  const addField = () => {
    if (newFieldKey.trim()) {
      onFieldsChange("add", { id: Date.now().toString(), key: newFieldKey, value: "" })
      setNewFieldKey("")
    }
  }

  return (
    <div
      className={`mb-6 p-4 rounded-lg border ${
        status === "complete" ? "border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.2)]" : "border-gray-700"
      } bg-gray-900/50 backdrop-blur-sm relative`}
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg">{title}</h3>
        <div className="flex items-center gap-3">
          {status === "complete" && (
            <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] animate-pulse" />
          )}
          {status === "in_progress" && (
            <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] animate-pulse" />
          )}
          <button onClick={onToggleCollapse} className="text-gray-400 hover:text-white transition-colors">
            {isCollapsed ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          {fields.map((field) => (
            <div key={field.id} className="flex items-center mb-3">
              <span className="w-1/3 text-gray-400 text-sm">{field.key}:</span>
              <Input
                value={field.value}
                onChange={(e) => onFieldsChange("update", { ...field, value: e.target.value })}
                className="flex-1 bg-gray-800/50 border-gray-700 h-9 text-sm"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onFieldsChange("remove", field)}
                className="ml-2 text-gray-400 hover:text-white h-9 w-9"
              >
                <X size={16} />
              </Button>
            </div>
          ))}
          <div className="flex items-center mt-4">
            <Input
              value={newFieldKey}
              onChange={(e) => setNewFieldKey(e.target.value)}
              placeholder="New field name"
              className="flex-1 mr-2 bg-gray-800/50 border-gray-700 h-9 text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addField()
                }
              }}
            />
            <Button onClick={addField} variant="outline" size="sm" className="h-9" disabled={!newFieldKey.trim()}>
              <Plus size={16} className="mr-1" /> Add Field
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

