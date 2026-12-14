import { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Building2,
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  RefreshCw,
  Loader2,
  MapPin,
} from 'lucide-react';
import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
} from '@/modules/clients/api';
import type { Client } from '@/modules/clients/types';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/page-header';
import { PaginationFooter } from '@/components/shared/pagination-footer';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Skeleton } from '@/components/shared/skeleton';

function getApiErrorMessage(error: unknown, fallback: string) {
  const response = (error as { response?: { data?: { message?: string } } })
    ?.response;
  return response?.data?.message || fallback;
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    npwp: '',
  });

  const fetchData = async () => {
    setIsError(false);
    try {
      const data = await getClients();
      setClients(data);
    } catch (error) {
      console.error(error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const filtered = clients.filter((client) => {
    const keyword = searchTerm.toLowerCase();
    return (
      client.name.toLowerCase().includes(keyword) ||
      (client.address || '').toLowerCase().includes(keyword) ||
      (client.npwp || '').toLowerCase().includes(keyword)
    );
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', address: '', npwp: '' });
    setIsOpen(true);
  };

  const handleOpenEdit = (client: Client) => {
    setEditingId(client.id);
    setFormData({
      name: client.name,
      address: client.address || '',
      npwp: client.npwp || '',
    });
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        address: formData.address.trim(),
        npwp: formData.npwp.trim(),
      };

      if (editingId) {
        await updateClient(editingId, payload);
        toast.success('Klien berhasil diperbarui');
      } else {
        await createClient(payload);
        toast.success('Klien baru berhasil ditambahkan');
      }
      setIsOpen(false);
      fetchData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal menyimpan data klien.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    setPendingDelete(id);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteClient(pendingDelete);
      toast.success('Klien berhasil dihapus');
      fetchData();
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          'Gagal menghapus klien. Pastikan tidak ada cabang atau PO terkait.',
        ),
      );
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="h-14 w-14 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
          <AlertTriangle className="h-7 w-7 text-destructive" />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-2">
          Gagal Memuat Klien
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mb-6">
          Tidak dapat memuat data klien. Periksa koneksi server.
        </p>
        <Button onClick={fetchData} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Coba Lagi
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-full space-y-6">
        <div className="h-10 w-64 rounded-lg bg-muted/70 animate-pulse" />
        <div className="bg-white rounded-xl shadow-sm ring-1 ring-border overflow-hidden">
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full space-y-6">
      <PageHeader
        icon={Building2}
        title="Klien / Penerima"
        subtitle="Perusahaan pemilik cabang dan tujuan dokumen"
      >
        <Button
          onClick={handleOpenAdd}
          className="bg-brand-800 hover:bg-brand-900 text-white font-semibold text-xs rounded-xl h-11 px-5 shadow-md transition-all active:scale-95"
        >
          <Plus className="mr-2 h-4 w-4" /> Tambah Klien
        </Button>
      </PageHeader>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-800 transition-colors" />
        <Input
          placeholder="Cari nama, alamat, atau NPWP..."
          className="pl-11 h-12 bg-white border-none ring-1 ring-border rounded-xl shadow-sm focus:ring-2 focus:ring-brand-800 transition-all font-medium text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm ring-1 ring-border flex flex-col">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow className="border-b border-border">
                <TableHead className="pl-6 py-3 text-xs font-semibold uppercase text-muted-foreground">
                  Nama Klien
                </TableHead>
                <TableHead className="py-3 px-4 text-xs font-semibold uppercase text-muted-foreground">
                  Alamat
                </TableHead>
                <TableHead className="py-3 px-4 text-xs font-semibold uppercase text-muted-foreground">
                  NPWP
                </TableHead>
                <TableHead className="py-3 px-4 text-center text-xs font-semibold uppercase text-muted-foreground">
                  Cabang
                </TableHead>
                <TableHead className="pr-6 py-3 text-right text-xs font-semibold uppercase text-muted-foreground">
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-24 text-center">
                    <div className="flex flex-col items-center gap-2 opacity-40">
                      <Building2 className="h-10 w-10 text-muted-foreground" />
                      <p className="text-xs font-bold uppercase italic text-muted-foreground">
                        Tidak ada klien ditemukan.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((client) => (
                  <TableRow
                    key={client.id}
                    className="hover:bg-muted/50 border-b border-border/50 last:border-none transition-colors"
                  >
                    <TableCell className="pl-6 py-3">
                      <span className="font-bold text-foreground text-sm">
                        {client.name}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-xs text-muted-foreground max-w-[260px]">
                      {client.address ? (
                        <div
                          className="flex items-center gap-1.5 truncate"
                          title={client.address}
                        >
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{client.address}</span>
                        </div>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-xs font-mono text-muted-foreground">
                      {client.npwp || '-'}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold bg-brand-50 text-brand-800 ring-1 ring-brand-200">
                        {client._count?.branches ?? 0}
                      </span>
                    </TableCell>
                    <TableCell className="pr-6 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(client)}
                          className="h-8 w-8 text-muted-foreground hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(client.id)}
                          className="h-8 w-8 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <PaginationFooter
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          onPageChange={setCurrentPage}
          label="KLIEN"
        />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Hapus Klien"
        description="Hapus klien ini? Klien yang masih memiliki cabang atau riwayat PO tidak bisa dihapus."
        onConfirm={handleConfirmDelete}
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md bg-white rounded-xl p-6 border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-bold text-xl text-foreground flex items-center gap-2">
              <Building2 className="h-5 w-5 text-brand-800" />
              {editingId ? 'Ubah Klien' : 'Tambah Klien Baru'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">
                Nama Klien / PT
              </Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                placeholder="Contoh: PT. REKSO NATIONAL FOOD"
                className="h-10 font-bold bg-muted border-none ring-1 ring-border focus:ring-2 focus:ring-brand-800"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">
                Alamat
              </Label>
              <Input
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="Alamat perusahaan"
                className="h-10 bg-muted border-none ring-1 ring-border focus:ring-2 focus:ring-brand-800"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold uppercase text-muted-foreground">
                NPWP
              </Label>
              <Input
                value={formData.npwp}
                onChange={(e) =>
                  setFormData({ ...formData, npwp: e.target.value })
                }
                placeholder="00.000.000.0-000.000"
                className="h-10 font-mono bg-muted border-none ring-1 ring-border focus:ring-2 focus:ring-brand-800"
              />
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-foreground hover:bg-foreground/90 text-white font-bold uppercase text-sm tracking-widest border-none transition-all active:scale-95 shadow-lg"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editingId ? (
                'Simpan Perubahan'
              ) : (
                'Tambah Klien'
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
