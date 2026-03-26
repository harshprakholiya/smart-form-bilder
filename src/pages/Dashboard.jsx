import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetForm } from "@/store/slices/formBuilderSlice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Calendar } from "lucide-react";
import { toast } from "sonner";
import {
  formatDateTime,
  loadFromLocalStorage,
  exportToJson,
  saveToLocalStorage,
} from "@/lib/utils";

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [formToDelete, setFormToDelete] = useState(null);

  /* --------------------------------------------
   * Load forms from localStorage
   * ------------------------------------------ */
  useEffect(() => {
    const stored = loadFromLocalStorage("formcraft_forms") || [];
    setForms(stored);
    setLoading(false);
  }, []);

  /* --------------------------------------------
   * Only show real forms
   * ------------------------------------------ */
  const validForms = useMemo(() => {
    return forms.filter((form) => {
      if (!form?.id) return false;
      if (!form?.name?.trim()) return false;
      return form.fields?.length > 0 || form.isPublished;
    });
  }, [forms]);

  /* --------------------------------------------
   * Handlers
   * ------------------------------------------ */
  const handleCreateNew = () => {
    dispatch(resetForm());
    navigate("/builder");
  };

  const handleEdit = (id) => navigate(`/builder/${id}`);
  const handlePreview = (id) => navigate(`/form/${id}`);
  const handleAnalytics = (id) => navigate(`/analytics/${id}`);

  const handleDelete = (form) => {
    setFormToDelete(form);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    const updated = forms.filter((f) => f.id !== formToDelete.id);
    setForms(updated);
    saveToLocalStorage("formcraft_forms", updated);
    toast.success("Form deleted");
    setDeleteDialogOpen(false);
    setFormToDelete(null);
  };

  const handleExport = (form) => {
    exportToJson(form, `${form.name.replace(/\s+/g, "_")}.json`);
    toast.success("Form exported");
  };

  const handleCopyLink = (id) => {
    navigator.clipboard.writeText(`${window.location.origin}/form/${id}`);
    toast.success("Link copied");
  };

  /* --------------------------------------------
   * Stats
   * ------------------------------------------ */
  const publishedCount = validForms.filter((f) => f.isPublished).length;
  const draftCount = validForms.filter((f) => !f.isPublished).length;
  const responseCount = validForms.reduce(
    (sum, f) => sum + (f.responseCount || 0),
    0
  );

  /* --------------------------------------------
   * Render
   * ------------------------------------------ */
  return (
    <div className="p-6 md:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">My Forms</h1>
            <p className="text-muted-foreground">
              Create and manage your forms
            </p>
          </div>
          <Button onClick={handleCreateNew}>
            <Plus className="w-4 h-4 mr-2" />
            Create New Form
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat title="Total Forms" value={validForms.length} />
          <Stat title="Published" value={publishedCount} />
          <Stat title="Drafts" value={draftCount} />
          <Stat title="Responses" value={responseCount} />
        </div>

        {/* Forms */}
        {loading ? (
          <SkeletonGrid />
        ) : validForms.length === 0 ? (
          <EmptyState onCreate={handleCreateNew} />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {validForms.map((form) => (
              <FormCard
                key={form.id}
                form={form}
                onEdit={handleEdit}
                onPreview={handlePreview}
                onAnalytics={handleAnalytics}
                onCopy={handleCopyLink}
                onExport={handleExport}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Form</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete “{formToDelete?.name}”?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive"
              onClick={confirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* --------------------------------------------
 * Small Components
 * ------------------------------------------ */

function Stat({ title, value }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{title}</p>
      </CardContent>
    </Card>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-40" />
      ))}
    </div>
  );
}

function EmptyState({ onCreate }) {
  return (
    <Card className="border-dashed">
      <CardContent className="py-12 text-center">
        <p className="mb-4">No forms yet</p>
        <Button onClick={onCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Create your first form
        </Button>
      </CardContent>
    </Card>
  );
}

function FormCard({
  form,
  onEdit,
  onPreview,
  onAnalytics,
  onCopy,
  onExport,
  onDelete,
}) {
  return (
    <Card className="hover:border-primary/50 transition">
      <CardHeader>
        <CardTitle>{form.name}</CardTitle>
        <CardDescription>
          {form.description || "No description"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="text-sm text-muted-foreground flex gap-4">
          <span>{form.fields?.length || 0} fields</span>
          <span>
            <Calendar className="inline w-3 h-3 mr-1" />
            {formatDateTime(form.updatedAt || form.createdAt)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => onEdit(form.id)}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPreview(form.id)}
          >
            Preview
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onAnalytics(form.id)}
          >
            📊
          </Button>
          <Button size="sm" variant="outline" onClick={() => onCopy(form.id)}>
            🔗
          </Button>
          <Button size="sm" variant="outline" onClick={() => onExport(form)}>
            JSON
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-destructive"
            onClick={() => onDelete(form)}
          >
            <Trash2 className="w-3 h-3 mr-1" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
