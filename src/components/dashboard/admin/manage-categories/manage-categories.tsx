'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import ImageUploadField from '@/components/dashboard/seller/image-upload-field'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  toggleAdminCategory,
  updateAdminCategory,
  type AdminCategory,
} from '@/lib/api/admin-marketplace'

const emptyForm = {
  name: '',
  description: '',
  image: [] as string[],
}

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback

export default function ManageCategories() {
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const [pendingDelete, setPendingDelete] = useState<AdminCategory | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadCategories = async () => {
    try {
      setLoading(true)
      const result = await getAdminCategories({ limit: 100 })
      setCategories(result.data ?? [])
    } catch (error) {
      toast.error(errorMessage(error, 'Could not load categories.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) void loadCategories()
    })
    return () => {
      cancelled = true
    }
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.name.trim()) {
      toast.error('Category name is required.')
      return
    }

    try {
      setSaving(true)

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image[0] ?? '',
      }

      if (editingId) {
        await updateAdminCategory(editingId, payload)
        toast.success('Category updated successfully.')
      } else {
        await createAdminCategory(payload)
        toast.success('Category created successfully.')
      }

      resetForm()
      await loadCategories()
    } catch (error) {
      toast.error(errorMessage(error, 'Something went wrong.'))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category: AdminCategory) => {
    setEditingId(category.id)
    setForm({
      name: category.name,
      description: category.description ?? '',
      image: category.image ? [category.image] : [],
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleStatus = async (category: AdminCategory) => {
    try {
      await toggleAdminCategory(category.id, !category.isActive)
      toast.success(
        category.isActive ? 'Category deactivated.' : 'Category activated.',
      )
      await loadCategories()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update status.'))
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return

    try {
      setDeleting(true)
      await deleteAdminCategory(pendingDelete.id)
      toast.success('Category deleted.')

      if (editingId === pendingDelete.id) resetForm()
      setPendingDelete(null)
      await loadCategories()
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete category.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0F1F2E]">
            Manage Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage marketplace product categories.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={loadCategories}
          disabled={loading}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </header>

      {/* Create / Edit form */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-[#0F1F2E]">
          {editingId ? 'Edit Category' : 'Add New Category'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="category-name"
              className="mb-1.5 block text-sm font-medium"
            >
              Category Name *
            </label>
            <Input
              id="category-name"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Example: Electronics"
              maxLength={60}
              required
            />
          </div>

          <div>
            <label
              htmlFor="category-description"
              className="mb-1.5 block text-sm font-medium"
            >
              Description
            </label>
            <textarea
              id="category-description"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Write category description..."
              rows={3}
              className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <ImageUploadField
            label="Category image"
            value={form.image}
            onChange={(image) => setForm((prev) => ({ ...prev, image }))}
            max={1}
            multiple={false}
            hint="PNG, JPEG, WEBP or GIF · uploaded to Cloudinary on save."
          />

          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#167D76] text-white hover:bg-[#0F635D]"
            >
              <Plus className="mr-2 h-4 w-4" />
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Category'
                  : 'Create Category'}
            </Button>

            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Categories table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-[#0F1F2E]">
            All Categories ({categories.length})
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Loading categories...
          </p>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-slate-700">
              No categories available.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first category using the form above.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Description</th>
                  <th className="px-5 py-3 font-medium">Listings</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#0F1F2E]">
                        {category.name}
                      </p>
                      <p className="text-xs text-slate-400">{category.slug}</p>
                    </td>

                    <td className="max-w-xs px-5 py-4 text-slate-500">
                      {category.description || '—'}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {category.listingCount ?? 0}
                    </td>

                    <td className="px-5 py-4">
                      <Badge
                        variant={category.isActive ? 'default' : 'secondary'}
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(category)}
                          aria-label={`Edit ${category.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatus(category)}
                        >
                          {category.isActive ? 'Deactivate' : 'Activate'}
                        </Button>

                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setPendingDelete(category)}
                          aria-label={`Delete ${category.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Delete confirmation */}
      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && !deleting && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this category?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-[#0F1F2E]">
                {pendingDelete?.name}
              </span>{' '}
              will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Category'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}