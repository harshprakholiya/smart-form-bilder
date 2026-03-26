import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addConditionalRule,
  updateConditionalRule,
  removeConditionalRule,
  addConditionToRule,
  updateCondition,
  removeCondition,
} from '@/store/slices/formBuilderSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { OPERATORS, ACTIONS, LOGIC_TYPES } from '@/lib/conditionalLogic';
import { Plus, Trash2, Zap } from 'lucide-react';

export default function ConditionalLogicPanel({ field }) {
  const dispatch = useDispatch();
  const { currentForm } = useSelector((state) => state.formBuilder);

  const rulesForField = currentForm.conditionalLogic.filter(
    (rule) => rule.targetFieldId === field.id
  );

  const otherFields = currentForm.fields.filter((f) => f.id !== field.id);

  const handleAddRule = () => {
    dispatch(addConditionalRule({ targetFieldId: field.id }));
  };

  const handleUpdateRule = (ruleId, updates) => {
    dispatch(updateConditionalRule({ ruleId, updates }));
  };

  const handleRemoveRule = (ruleId) => {
    dispatch(removeConditionalRule(ruleId));
  };

  const handleAddCondition = (ruleId) => {
    dispatch(addConditionToRule({ ruleId }));
  };

  const handleUpdateCondition = (ruleId, conditionId, updates) => {
    dispatch(updateCondition({ ruleId, conditionId, updates }));
  };

  const handleRemoveCondition = (ruleId, conditionId) => {
    dispatch(removeCondition({ ruleId, conditionId }));
  };

  const getFieldOptions = (fieldId) => {
    const selectedField = currentForm.fields.find((f) => f.id === fieldId);
    if (selectedField?.options) {
      return selectedField.options;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-primary" />
          <h3 className="font-semibold">Conditional Logic</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Control when this field is visible based on other field values.
        </p>

        {otherFields.length === 0 && (
          <div className="text-center py-8 text-sm text-muted-foreground">
            Add more fields to create conditional logic rules.
          </div>
        )}

        {rulesForField.length === 0 && otherFields.length > 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground mb-4">
              No conditional rules set for this field.
            </p>
            <Button
              variant="outline"
              onClick={handleAddRule}
              className="gap-2"
              data-testid="add-rule-btn"
            >
              <Plus className="w-4 h-4" />
              Add Rule
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {rulesForField.map((rule, ruleIndex) => (
            <Card key={rule.id} className="border-dashed">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium">Rule {ruleIndex + 1}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => handleRemoveRule(rule.id)}
                    data-testid={`remove-rule-${ruleIndex}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Action */}
                <div className="flex items-center gap-2 mb-4">
                  <Select
                    value={rule.action}
                    onValueChange={(value) => handleUpdateRule(rule.id, { action: value })}
                  >
                    <SelectTrigger className="w-24" data-testid={`rule-action-${ruleIndex}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ACTIONS.map((action) => (
                        <SelectItem key={action.value} value={action.value}>
                          {action.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">this field when</span>
                  <Select
                    value={rule.logicType}
                    onValueChange={(value) => handleUpdateRule(rule.id, { logicType: value })}
                  >
                    <SelectTrigger className="w-40" data-testid={`rule-logic-${ruleIndex}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LOGIC_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Conditions */}
                <div className="space-y-2">
                  {rule.conditions.map((condition, condIndex) => {
                    const fieldOptions = getFieldOptions(condition.fieldId);

                    return (
                      <div
                        key={condition.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-muted/30"
                      >
                        {/* Field selector */}
                        <Select
                          value={condition.fieldId}
                          onValueChange={(value) =>
                            handleUpdateCondition(rule.id, condition.id, { fieldId: value, value: '' })
                          }
                        >
                          <SelectTrigger className="w-32" data-testid={`condition-field-${ruleIndex}-${condIndex}`}>
                            <SelectValue placeholder="Field" />
                          </SelectTrigger>
                          <SelectContent>
                            {otherFields.map((f) => (
                              <SelectItem key={f.id} value={f.id}>
                                {f.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {/* Operator */}
                        <Select
                          value={condition.operator}
                          onValueChange={(value) =>
                            handleUpdateCondition(rule.id, condition.id, { operator: value })
                          }
                        >
                          <SelectTrigger className="w-36" data-testid={`condition-operator-${ruleIndex}-${condIndex}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {OPERATORS.map((op) => (
                              <SelectItem key={op.value} value={op.value}>
                                {op.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        {/* Value */}
                        {!['is_empty', 'is_not_empty'].includes(condition.operator) && (
                          fieldOptions ? (
                            <Select
                              value={condition.value}
                              onValueChange={(value) =>
                                handleUpdateCondition(rule.id, condition.id, { value })
                              }
                            >
                              <SelectTrigger className="flex-1" data-testid={`condition-value-${ruleIndex}-${condIndex}`}>
                                <SelectValue placeholder="Select value" />
                              </SelectTrigger>
                              <SelectContent>
                                {fieldOptions.map((opt) => (
                                  <SelectItem key={opt.id} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Input
                              value={condition.value}
                              onChange={(e) =>
                                handleUpdateCondition(rule.id, condition.id, { value: e.target.value })
                              }
                              placeholder="Value"
                              className="flex-1"
                              data-testid={`condition-value-input-${ruleIndex}-${condIndex}`}
                            />
                          )
                        )}

                        {/* Remove condition */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleRemoveCondition(rule.id, condition.id)}
                          disabled={rule.conditions.length <= 1}
                          data-testid={`remove-condition-${ruleIndex}-${condIndex}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>

                {/* Add condition button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleAddCondition(rule.id)}
                  className="mt-2 gap-2"
                  data-testid={`add-condition-${ruleIndex}`}
                >
                  <Plus className="w-3 h-3" />
                  Add Condition
                </Button>
              </CardContent>
            </Card>
          ))}

          {/* Add Rule Button */}
          {rulesForField.length > 0 && otherFields.length > 0 && (
            <Button
              variant="outline"
              onClick={handleAddRule}
              className="w-full gap-2"
              data-testid="add-another-rule-btn"
            >
              <Plus className="w-4 h-4" />
              Add Another Rule
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
