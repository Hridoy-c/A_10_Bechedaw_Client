'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

import {
  activateCategory,
  createCategory,
  deactivateCategory,
  deleteCategory,
  getAllCategories,
  updateCategory,
  type Category,
} from '@/lib/api/categories'

const emptyForm = {
  name: '',
  description: '',
  image: '',
}

export default function ManageCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const loadCategories = async () => {
    try {
      setLoading(true)

      const result = await getAllCategories()
      setCategories(result.data ?? [])
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load categories.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCategories()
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
        image: form.image.trim(),
      }

      if (editingId) {
        await updateCategory(editingId, payload)
        toast.success('Category updated successfully.')
      } else {
        await createCategory(payload)
        toast.success('Category created successfully.')
      }

      resetForm()
      await loadCategories()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category: Category) => {
    setEditingId(category.id)

    setForm({
      name: category.name,
      description: category.description ?? '',
      image: category.image ?? '',
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleStatus = async (category: Category) => {
    try {
      if (category.isActive) {
        await deactivateCategory(category.id)
        toast.success('Category deactivated.')
      } else {
        await activateCategory(category.id)
        toast.success('Category activated.')
      }

      await loadCategories()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not update status.',
      )
    }
  }

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    )

    if (!confirmed) return

    try {
      await deleteCategory(category.id)
      toast.success('Category deleted.')
      await loadCategories()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not delete category.',
      )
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
            <label className="mb-1.5 block text-sm font-medium">
              Category Name *
            </label>

            <Input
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
            <label className="mb-1.5 block text-sm font-medium">
              Description
            </label>

            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Write category description..."
              rows={3}
              className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Image URL
            </label>

            <Input
              value={form.image}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, image: e.target.value }))
              }
              placeholder="https://example.com/image.jpg"
            />
          </div>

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
                      <p className="text-xs text-slate-400">
                        {category.slug}
                      </p>
                    </td>

                    <td className="max-w-xs px-5 py-4 text-slate-500">
                      {category.description || '—'}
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
                          onClick={() => handleDelete(category)}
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
    </div>
  )
}