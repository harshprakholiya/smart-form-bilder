import React, { useEffect, useCallback, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  setCurrentForm,
  updateFormMeta,
  addField,
  reorderFields,
  setActiveField,
  setIsDragging,
  resetForm,
  importForm,
} from "@/store/slices/formBuilderSlice";
import {
  createForm,
  updateForm,
  fetchFormById,
} from "@/store/slices/formsSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import FieldSidebar from "@/components/builder/FieldSidebar";
import BuilderCanvas from "@/components/builder/BuilderCanvas";
import FieldPropertiesPanel from "@/components/builder/FieldPropertiesPanel";
import ConditionalLogicPanel from "@/components/builder/ConditionalLogicPanel";
import FormPreview from "@/components/builder/FormPreview";
import {
  Save,
  Eye,
  Download,
  Upload,
  Settings,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  exportToJson,
  importFromJson,
  saveToLocalStorage,
  loadFromLocalStorage,
} from "@/lib/utils";



export default function FormBuilder() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentForm, activeFieldId, isDragging } = useSelector(
    (state) => state.formBuilder
  );
  const { loading } = useSelector((state) => state.forms);
  const [activeTab, setActiveTab] = useState("properties");
  const [showPreview, setShowPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
  if (formId) {
    const localForms = loadFromLocalStorage('formcraft_forms') || [];
    const localForm = localForms.find(f => f.id === formId);

    if (localForm) {
      dispatch(setCurrentForm(localForm));
    } else {
      toast.error('Form not found');
      navigate('/', { replace: true });
    }
  } else {
    dispatch(resetForm());
  }
}, [formId, dispatch, navigate]);

  const handleDragStart = useCallback(() => {
    dispatch(setIsDragging(true));
  }, [dispatch]);

  const handleDragEnd = useCallback(
    (event) => {
      const { active, over } = event;
      dispatch(setIsDragging(false));

      if (!over) return;

      if (active.data?.current?.type === "new-field") {
        const fieldType = active.data.current.fieldType;
        const fields = currentForm?.fields || [];
        const overIndex = fields.findIndex((f) => f.id === over.id);
        dispatch(
          addField({
            type: fieldType,
            index: overIndex !== -1 ? overIndex : undefined,
          })
        );
      } else if (active.id !== over.id) {
        dispatch(reorderFields({ activeId: active.id, overId: over.id }));
      }
    },
    [dispatch, currentForm?.fields]
  );

  const handleExport = () => {
  exportToJson(
    form,
    `${form.name || 'form'}.json`
  );
  toast.success('Form exported');
};

  const handleSave = async () => {
  if (!currentForm?.name?.trim()) {
    toast.error('Please enter a form name');
    return;
  }

  setIsSaving(true);

  try {
    const now = new Date().toISOString();
    const isNew = !currentForm.id;

    const formToSave = {
      ...currentForm,
      id: currentForm.id ?? `form_${Date.now()}`,
      createdAt: currentForm.createdAt ?? now,
      updatedAt: now,
      isPublished: currentForm.isPublished ?? false,
      responseCount: currentForm.responseCount ?? 0,
    };

    


    // ✅ Save to Redux (UI state)
    dispatch(setCurrentForm(formToSave));

    // ✅ Save to localStorage (source of truth)
    const localForms = loadFromLocalStorage('formcraft_forms') || [];
    const exists = localForms.some(f => f.id === formToSave.id);

    const updatedLocalForms = exists
      ? localForms.map(f => (f.id === formToSave.id ? formToSave : f))
      : [...localForms, formToSave];

    saveToLocalStorage('formcraft_forms', updatedLocalForms);

    // ✅ Navigate ONLY after save
    if (isNew) {
      navigate(`/builder/${formToSave.id}`, { replace: true });
    }

    toast.success('Form saved locally');
  } catch (err) {
    console.error(err);
    toast.error('Failed to save form');
  } finally {
    setIsSaving(false);
  }
};

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await importFromJson(file);
      dispatch(
        importForm({
          ...data,
          id: null,
          name: `${data.name} (Imported)`,
        })
      );
      toast.success("Form imported successfully");
    } catch (error) {
      toast.error("Failed to import form: Invalid JSON file");
    }

    event.target.value = "";
  };

  const activeField = currentForm?.fields?.find((f) => f.id === activeFieldId);

  if (!currentForm) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-background">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            aria-label="Back to dashboard"
            data-testid="back-to-dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex flex-col">
            <Input
              value={currentForm.name || ""}
              onChange={(e) =>
                dispatch(updateFormMeta({ name: e.target.value }))
              }
              className="h-8 text-lg font-semibold border-none shadow-none focus-visible:ring-0 p-0"
              placeholder="Untitled Form"
              data-testid="form-name-input"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".json"
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            data-testid="import-form-btn"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            data-testid="export-form-btn"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            data-testid="preview-toggle-btn"
          >
            <Eye className="w-4 h-4 mr-2" />
            {showPreview ? "Editor" : "Preview"}
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving || loading}
            data-testid="save-form-btn"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      {showPreview ? (
        <div className="flex-1 overflow-auto p-8 bg-muted/30">
          <div className="max-w-2xl mx-auto">
            <FormPreview />
          </div>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex-1 flex overflow-hidden">
            {/* Left Sidebar - Field Types */}
            <div className="w-64 border-r bg-background flex-shrink-0">
              <FieldSidebar />
            </div>

            {/* Center - Builder Canvas */}
            <div className="flex-1 overflow-auto bg-muted/30 dot-pattern">
              <div className="p-6">
                <BuilderCanvas />
              </div>
            </div>

            {/* Right Sidebar - Properties */}
            <div className="w-80 border-l bg-background flex-shrink-0">
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="h-full flex flex-col"
              >
                <TabsList className="w-full rounded-none border-b h-auto p-0">
                  <TabsTrigger
                    value="properties"
                    className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                    data-testid="properties-tab"
                  >
                    Properties
                  </TabsTrigger>
                  <TabsTrigger
                    value="logic"
                    className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                    data-testid="logic-tab"
                  >
                    Logic
                  </TabsTrigger>
                  <TabsTrigger
                    value="settings"
                    className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary"
                    data-testid="settings-tab"
                  >
                    Settings
                  </TabsTrigger>
                </TabsList>

                <ScrollArea className="flex-1">
                  <TabsContent value="properties" className="m-0 p-4">
                    {activeField ? (
                      <FieldPropertiesPanel field={activeField} />
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Sparkles className="w-10 h-10 text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Select a field to edit its properties
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="logic" className="m-0 p-4">
                    {activeField ? (
                      <ConditionalLogicPanel field={activeField} />
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Settings className="w-10 h-10 text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          Select a field to configure conditional logic
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="settings" className="m-0 p-4 space-y-4">
                    <div>
                      <label className="text-sm font-medium">
                        Form Description
                      </label>
                      <Textarea
                        value={currentForm.description || ""}
                        onChange={(e) =>
                          dispatch(
                            updateFormMeta({ description: e.target.value })
                          )
                        }
                        placeholder="Add a description for your form..."
                        className="mt-1.5"
                        rows={3}
                        data-testid="form-description-input"
                      />
                    </div>
                    <Separator />
                    <div>
                      <label className="text-sm font-medium">
                        Submit Button Text
                      </label>
                      <Input
                        value={currentForm.settings?.submitButtonText || ""}
                        onChange={(e) =>
                          dispatch(
                            updateFormMeta({
                              settings: {
                                ...(currentForm.settings || {}),
                                submitButtonText: e.target.value,
                              },
                            })
                          )
                        }
                        placeholder="Submit"
                        className="mt-1.5"
                        data-testid="submit-btn-text-input"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">
                        Success Message
                      </label>
                      <Textarea
                        value={currentForm.settings?.successMessage || ""}
                        onChange={(e) =>
                          dispatch(
                            updateFormMeta({
                              settings: {
                                ...(currentForm.settings || {}),
                                successMessage: e.target.value,
                              },
                            })
                          )
                        }
                        placeholder="Thank you for your submission!"
                        className="mt-1.5"
                        rows={2}
                        data-testid="success-message-input"
                      />
                    </div>
                  </TabsContent>
                </ScrollArea>
              </Tabs>
            </div>
          </div>
        </DndContext>
      )}
    </div>
  );
}
