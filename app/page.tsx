'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface ColumnConfig {
  key: string;
  label: string;
  placeholder?: string;
  type?: string;
  options?: string[];
}

interface TableConfig {
  label: string;
  group: 'utama' | 'relasi';
  pk: string;
  pk2?: string;
  columns: ColumnConfig[];
}

const TABLES_CONFIG: Record<string, TableConfig> = {
  peserta_bpjs: {
    label: '1. Peserta BPJS',
    group: 'utama',
    pk: 'id_peserta',
    columns: [
      { key: 'id_peserta', label: 'ID Peserta', placeholder: 'PS012' },
      { key: 'nik', label: 'NIK (16 Digit)', placeholder: '357801...' },
      { key: 'nama_peserta', label: 'Nama Peserta', placeholder: 'Nama Lengkap' },
      { key: 'tanggal_lahir', label: 'Tgl Lahir', type: 'date' },
      { key: 'jenis_kelamin', label: 'Gender', type: 'select', options: ['Laki-laki', 'Perempuan'] },
      { key: 'kelas_rawat', label: 'Kelas', type: 'select', options: ['Kelas 1', 'Kelas 2', 'Kelas 3'] },
      { key: 'status_kepesertaan', label: 'Status', type: 'select', options: ['Aktif', 'Non-Aktif'] },
      { key: 'no_telepon', label: 'No. Telp', placeholder: '0812...' },
      { key: 'alamat', label: 'Alamat', placeholder: 'Jl. Ketintang...' },
    ],
  },
  faskes_tingkat_1: {
    label: '2. Faskes Tingkat 1',
    group: 'utama',
    pk: 'id_faskes',
    columns: [
      { key: 'id_faskes', label: 'ID Faskes', placeholder: 'FK011' },
      { key: 'kode_faskes', label: 'Kode Faskes', placeholder: 'PUSK11' },
      { key: 'nama_faskes', label: 'Nama Faskes', placeholder: 'Puskesmas Gayungan' },
      { key: 'jenis_faskes', label: 'Jenis', type: 'select', options: ['Puskesmas', 'Klinik Pratama', 'Dokter Praktik'] },
      { key: 'kota_kabupaten', label: 'Kota/Kab', placeholder: 'Surabaya' },
      { key: 'alamat_faskes', label: 'Alamat', placeholder: 'Jl. Gayungsari...' },
    ],
  },
  dokter: {
    label: '3. Dokter',
    group: 'utama',
    pk: 'id_dokter',
    columns: [
      { key: 'id_dokter', label: 'ID Dokter', placeholder: 'DK011' },
      { key: 'nip_sip', label: 'NIP / SIP', placeholder: 'SIP011' },
      { key: 'nama_dokter', label: 'Nama Dokter', placeholder: 'Dr. Budi Santoso' },
      { key: 'spesialisasi', label: 'Spesialisasi', placeholder: 'Dokter Umum' },
      { key: 'no_telepon', label: 'No. Telp', placeholder: '0856...' },
      { key: 'id_faskes', label: 'ID Faskes (FK)', placeholder: 'FK001' },
    ],
  },
  kunjungan_berobat: {
    label: '4. Kunjungan Berobat',
    group: 'utama',
    pk: 'id_kunjungan',
    columns: [
      { key: 'id_kunjungan', label: 'ID Kunjungan', placeholder: 'KJ013' },
      { key: 'tanggal_kunjungan', label: 'Waktu Kunjungan', type: 'datetime-local' },
      { key: 'id_peserta', label: 'ID Peserta (FK)', placeholder: 'PS001' },
      { key: 'id_dokter', label: 'ID Dokter (FK)', placeholder: 'DK001' },
      { key: 'id_faskes', label: 'ID Faskes (FK)', placeholder: 'FK001' },
      { key: 'keluhan_utama', label: 'Keluhan Utama', placeholder: 'Demam tinggi & pusing' },
      { key: 'tekanan_darah', label: 'Tensi', placeholder: '120/80' },
      { key: 'suhu_tubuh', label: 'Suhu (°C)', type: 'number', placeholder: '37.5' },
      { key: 'kondisi_darurat', label: 'Darurat?', type: 'select', options: ['false', 'true'] },
      { key: 'status_pulang', label: 'Status Pulang', type: 'select', options: ['Pulang', 'Dirujuk', 'Rawat Inap'] },
    ],
  },
  diagnosis_icd10: {
    label: '5. Diagnosis (ICD-10)',
    group: 'utama',
    pk: 'kode_icd10',
    columns: [
      { key: 'kode_icd10', label: 'Kode ICD-10', placeholder: 'E11' },
      { key: 'nama_penyakit', label: 'Nama Penyakit', placeholder: 'Diabetes Melitus' },
      { key: 'kategori_penyakit', label: 'Kategori', placeholder: 'Penyakit Metabolik' },
      { key: 'keterangan', label: 'Keterangan', placeholder: 'Kadar gula darah tinggi' },
    ],
  },
  obat: {
    label: '6. Obat',
    group: 'utama',
    pk: 'id_obat',
    columns: [
      { key: 'id_obat', label: 'ID Obat', placeholder: 'OB011' },
      { key: 'nama_obat', label: 'Nama Obat', placeholder: 'Metformin' },
      { key: 'jenis_obat', label: 'Jenis Obat', placeholder: 'Antidiabetes' },
      { key: 'satuan', label: 'Satuan', type: 'select', options: ['Tablet', 'Kapsul', 'Botol', 'Tube', 'Krim', 'Inhaler'] },
      { key: 'stok_obat', label: 'Stok', type: 'number', placeholder: '100' },
    ],
  },
  resep_obat: {
    label: '7. Resep Obat',
    group: 'utama',
    pk: 'id_resep',
    columns: [
      { key: 'id_resep', label: 'ID Resep', placeholder: 'RP003' },
      { key: 'tanggal_resep', label: 'Waktu Resep', type: 'datetime-local' },
      { key: 'id_kunjungan', label: 'ID Kunjungan (FK)', placeholder: 'KJ002' },
      { key: 'catatan_apoteker', label: 'Catatan Apoteker', placeholder: 'Diminum 3x1 sesudah makan' },
    ],
  },
  surat_rujukan_rs: {
    label: '8. Surat Rujukan RS',
    group: 'utama',
    pk: 'no_rujukan',
    columns: [
      { key: 'no_rujukan', label: 'No. Rujukan', placeholder: 'RJ005' },
      { key: 'tanggal_rujukan', label: 'Waktu Rujukan', type: 'datetime-local' },
      { key: 'id_kunjungan', label: 'ID Kunjungan (FK)', placeholder: 'KJ003' },
      { key: 'rs_tujuan', label: 'RS Tujuan', placeholder: 'RSUD Dr. Soetomo' },
      { key: 'poli_tujuan', label: 'Poli Tujuan', placeholder: 'Poli Penyakit Dalam' },
      { key: 'alasan_rujukan', label: 'Alasan Rujukan', placeholder: 'Membutuhkan alat spesialistik' },
      { key: 'masa_berlaku', label: 'Masa Berlaku', type: 'date' },
    ],
  },
  kunjungan_diagnosis: {
    label: '9. Detail Diagnosis (M:N)',
    group: 'relasi',
    pk: 'id_kunjungan',
    pk2: 'kode_icd10',
    columns: [
      { key: 'id_kunjungan', label: 'ID Kunjungan (PK/FK)', placeholder: 'KJ001' },
      { key: 'kode_icd10', label: 'Kode ICD-10 (PK/FK)', placeholder: 'J00' },
    ],
  },
  detail_resep: {
    label: '10. Detail Resep (M:N)',
    group: 'relasi',
    pk: 'id_resep',
    pk2: 'id_obat',
    columns: [
      { key: 'id_resep', label: 'ID Resep (PK/FK)', placeholder: 'RP001' },
      { key: 'id_obat', label: 'ID Obat (PK/FK)', placeholder: 'OB001' },
      { key: 'jumlah', label: 'Jumlah Obat', type: 'number', placeholder: '10' },
      { key: 'aturan_pakai', label: 'Aturan Pakai', placeholder: 'Minum 3 kali sehari' },
    ],
  },
};

export default function SuperadminDashboard() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [rows, setRows] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [editingRow, setEditingRow] = useState<Record<string, any> | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [filterBulan, setFilterBulan] = useState<string>('2026-12');

  const [stats, setStats] = useState<{
    peserta: number;
    faskes: number;
    dokter: number;
    kunjungan: number;
    resep: number;
    obat: number;
    rujukan: number;
    belumBerkunjung: Record<string, any>[];
    topRujukan: { kode_icd10: string; nama_penyakit: string; jumlah_rujukan: number }[];
  }>({
    peserta: 0,
    faskes: 0,
    dokter: 0,
    kunjungan: 0,
    resep: 0,
    obat: 0,
    rujukan: 0,
    belumBerkunjung: [],
    topRujukan: [],
  });

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchDashboardStats();
    } else {
      fetchTableData(activeTab);
    }
    setFormData({});
    setEditingRow(null);
    setErrorMsg('');
    setSuccessMsg('');
  }, [activeTab, filterBulan]);

  const fetchDashboardStats = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [pRes, fRes, dRes, kRes, rpRes, oRes, rRes, kdRes, icdRes] = await Promise.all([
        supabase.from('peserta_bpjs').select('*'),
        supabase.from('faskes_tingkat_1').select('id_faskes'),
        supabase.from('dokter').select('id_dokter'),
        supabase.from('kunjungan_berobat').select('id_kunjungan, id_peserta'),
        supabase.from('resep_obat').select('id_resep'),
        supabase.from('obat').select('id_obat'),
        supabase.from('surat_rujukan_rs').select('*'),
        supabase.from('kunjungan_diagnosis').select('*'),
        supabase.from('diagnosis_icd10').select('*'),
      ]);

      if (pRes.error) throw pRes.error;

      // Kueri DQL 4.2: Peserta BPJS Aktif Belum Pernah Berkunjung (NOT EXISTS)
      const allPeserta = pRes.data || [];
      const visitedIds = new Set((kRes.data || []).map((k: any) => k.id_peserta));
      const inactiveVisitors = allPeserta.filter(
        (p: any) => p.status_kepesertaan === 'Aktif' && !visitedIds.has(p.id_peserta)
      );

      // Kueri DQL 4.1: Top 5 Penyakit Terbanyak yang Dirujuk ke RS pada Bulan Tertentu
      const rujukanBulanIni = (rRes.data || []).filter((r: any) =>
        String(r.tanggal_rujukan || '').startsWith(filterBulan)
      );
      const icdMap = new Map((icdRes.data || []).map((d: any) => [d.kode_icd10, d.nama_penyakit]));
      const countMap: Record<string, number> = {};

      rujukanBulanIni.forEach((ruj: any) => {
        const diagList = (kdRes.data || []).filter((kd: any) => kd.id_kunjungan === ruj.id_kunjungan);
        diagList.forEach((kd: any) => {
          countMap[kd.kode_icd10] = (countMap[kd.kode_icd10] || 0) + 1;
        });
      });

      const top5Rujukan = Object.entries(countMap)
        .map(([kode, jumlah]) => ({
          kode_icd10: kode,
          nama_penyakit: icdMap.get(kode) || kode,
          jumlah_rujukan: jumlah,
        }))
        .sort((a, b) => b.jumlah_rujukan - a.jumlah_rujukan)
        .slice(0, 5);

      setStats({
        peserta: allPeserta.length,
        faskes: (fRes.data || []).length,
        dokter: (dRes.data || []).length,
        kunjungan: (kRes.data || []).length,
        resep: (rpRes.data || []).length,
        obat: (oRes.data || []).length,
        rujukan: (rRes.data || []).length,
        belumBerkunjung: inactiveVisitors,
        topRujukan: top5Rujukan,
      });
    } catch (err: any) {
      setErrorMsg('Gagal terhubung ke Supabase: ' + err.message);
    }
    setLoading(false);
  };

  const fetchTableData = async (tableName: string) => {
    setLoading(true);
    const pk = TABLES_CONFIG[tableName].pk;
    const { data, error } = await supabase.from(tableName).select('*').order(pk, { ascending: true });
    if (error) {
      setErrorMsg('Gagal mengambil data: ' + error.message);
    } else {
      setRows(data || []);
    }
    setLoading(false);
  };

  const handleInputChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    const config = TABLES_CONFIG[activeTab];

    const payload: Record<string, any> = { ...formData };
    config.columns.forEach((col) => {
      if (col.type === 'select' && payload[col.key] === undefined && col.options) {
        payload[col.key] = col.options[0];
      }
      if (col.key === 'kondisi_darurat') {
        payload[col.key] = payload[col.key] === 'true' || payload[col.key] === true;
      }
      if (col.type === 'number' && payload[col.key] !== undefined && payload[col.key] !== '') {
        payload[col.key] = Number(payload[col.key]);
      }
    });

    if (editingRow) {
      let query = supabase.from(activeTab).update(payload).eq(config.pk, editingRow[config.pk]);
      if (config.pk2) {
        query = query.eq(config.pk2, editingRow[config.pk2]);
      }
      const { error } = await query;

      if (error) {
        setErrorMsg('Error UPDATE: ' + error.message);
      } else {
        setSuccessMsg('Data berhasil diperbarui!');
        setEditingRow(null);
        setFormData({});
        fetchTableData(activeTab);
      }
    } else {
      const { error } = await supabase.from(activeTab).insert([payload]);
      if (error) {
        setErrorMsg('Error INSERT (Cek keunikan Primary Key & validitas Foreign Key): ' + error.message);
      } else {
        setSuccessMsg('Data baru berhasil ditambahkan ke database!');
        setFormData({});
        fetchTableData(activeTab);
      }
    }
  };

  const handleEdit = (row: Record<string, any>) => {
    setEditingRow(row);
    const formatted: Record<string, any> = { ...row };
    if (typeof formatted.kondisi_darurat === 'boolean') {
      formatted.kondisi_darurat = String(formatted.kondisi_darurat);
    }
    setFormData(formatted);
    setErrorMsg('');
    setSuccessMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (row: Record<string, any>) => {
    const config = TABLES_CONFIG[activeTab];
    const labelId = config.pk2 ? `${row[config.pk]} - ${row[config.pk2]}` : row[config.pk];
    if (!confirm(`Yakin ingin menghapus data (${labelId})?`)) return;

    setErrorMsg('');
    setSuccessMsg('');

    let query = supabase.from(activeTab).delete().eq(config.pk, row[config.pk]);
    if (config.pk2) {
      query = query.eq(config.pk2, row[config.pk2]);
    }

    const { error } = await query;
    if (error) {
      setErrorMsg('Gagal menghapus (Data masih direferensikan oleh tabel lain / Foreign Key): ' + error.message);
    } else {
      setSuccessMsg(`Data (${labelId}) berhasil dihapus!`);
      fetchTableData(activeTab);
    }
  };

  const currentConfig = TABLES_CONFIG[activeTab];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans text-slate-800">
      {/* Sidebar Navigasi Superadmin */}
      <aside className="w-full md:w-72 bg-emerald-900 text-white flex flex-col shadow-lg shrink-0">
        <div className="p-5 border-b border-emerald-800">
          <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
            Superadmin Panel • Kelompok V
          </div>
          <h1 className="text-lg font-bold mt-1 leading-snug">
            SIM Pelayanan BPJS & Rekam Medis
          </h1>
          <p className="text-xs text-emerald-200 mt-1">PTI UNESA • 8 Entitas & 10 Tabel 3NF</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            📊 Dashboard & 2 Kueri DQL
          </button>

          <div className="pt-3 pb-1 px-4 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            8 Entitas Utama (CRUD)
          </div>

          {Object.entries(TABLES_CONFIG)
            .filter(([, cfg]) => cfg.group === 'utama')
            .map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${
                  activeTab === key
                    ? 'bg-emerald-600 text-white font-semibold shadow'
                    : 'text-emerald-100 hover:bg-emerald-800'
                }`}
              >
                {cfg.label}
              </button>
            ))}

          <div className="pt-3 pb-1 px-4 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Tabel Relasi M:N (3NF)
          </div>

          {Object.entries(TABLES_CONFIG)
            .filter(([, cfg]) => cfg.group === 'relasi')
            .map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`w-full text-left px-4 py-2 rounded-lg text-sm transition ${
                  activeTab === key
                    ? 'bg-emerald-600 text-white font-semibold shadow'
                    : 'text-emerald-100 hover:bg-emerald-800'
                }`}
              >
                {cfg.label}
              </button>
            ))}
        </nav>

        <div className="p-4 border-t border-emerald-800 text-xs text-emerald-300">
          Status DB: <span className="text-emerald-400 font-bold">● Terhubung Live</span>
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {errorMsg && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 text-sm rounded">
            {successMsg}
          </div>
        )}

        {activeTab === 'dashboard' ? (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Ringkasan Sistem & Pengujian DQL</h2>
              <p className="text-sm text-slate-500">
                Visualisasi langsung 8 entitas utama dan 2 target kueri DQL wajib (Bab IV Laporan Basis Data).
              </p>
            </div>

            {/* Kartu Statistik Entitas */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {[
                { title: 'Peserta BPJS', val: stats.peserta, color: 'border-emerald-500' },
                { title: 'Faskes Tk. 1', val: stats.faskes, color: 'border-blue-500' },
                { title: 'Dokter', val: stats.dokter, color: 'border-indigo-500' },
                { title: 'Kunjungan', val: stats.kunjungan, color: 'border-amber-500' },
                { title: 'Resep Obat', val: stats.resep, color: 'border-purple-500' },
                { title: 'Jenis Obat', val: stats.obat, color: 'border-teal-500' },
                { title: 'Surat Rujukan', val: stats.rujukan, color: 'border-rose-500' },
              ].map((card, i) => (
                <div key={i} className={`bg-white p-4 rounded-xl shadow-sm border-l-4 ${card.color}`}>
                  <div className="text-xs text-slate-500 font-medium">{card.title}</div>
                  <div className="text-2xl font-bold mt-1">{loading ? '...' : card.val}</div>
                </div>
              ))}
            </div>

            {/* Kueri DQL 4.1: Top 5 Penyakit Terbanyak Dirujuk */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    1. Kueri DQL: 5 Penyakit (Diagnosis) Terbanyak Dirujuk ke RS
                  </h3>
                  <p className="text-xs text-slate-500">
                    Implementasi INNER JOIN (surat_rujukan_rs, kunjungan_berobat, kunjungan_diagnosis, diagnosis_icd10), COUNT(), & ORDER BY
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-slate-600">Periode Bulan:</label>
                  <input
                    type="month"
                    value={filterBulan}
                    onChange={(e) => setFilterBulan(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 border-b">
                      <th className="p-3">Peringkat</th>
                      <th className="p-3">Kode ICD-10</th>
                      <th className="p-3">Nama Penyakit</th>
                      <th className="p-3">Jumlah Rujukan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topRujukan.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-slate-400">
                          Tidak ada data rujukan pada bulan {filterBulan}.
                        </td>
                      </tr>
                    ) : (
                      stats.topRujukan.map((item, idx) => (
                        <tr key={item.kode_icd10} className="border-b hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-500">#{idx + 1}</td>
                          <td className="p-3 font-mono font-semibold text-rose-700">{item.kode_icd10}</td>
                          <td className="p-3 font-medium">{item.nama_penyakit}</td>
                          <td className="p-3">
                            <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-bold">
                              {item.jumlah_rujukan} Rujukan
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Kueri DQL 4.2: Peserta BPJS Aktif Belum Pernah Berkunjung */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    2. Kueri DQL: Peserta BPJS Aktif Belum Pernah Berkunjung (NOT EXISTS)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sesuai pengujian Bab IV Sub-bab 4.2 Laporan Basis Data
                  </p>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full">
                  {stats.belumBerkunjung.length} Peserta Ditemukan
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 border-b">
                      <th className="p-3">ID Peserta</th>
                      <th className="p-3">NIK</th>
                      <th className="p-3">Nama Peserta</th>
                      <th className="p-3">Kelas Rawat</th>
                      <th className="p-3">Status Kepesertaan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.belumBerkunjung.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-slate-400">
                          Semua peserta aktif sudah memiliki riwayat kunjungan.
                        </td>
                      </tr>
                    ) : (
                      stats.belumBerkunjung.map((p) => (
                        <tr key={p.id_peserta} className="border-b hover:bg-slate-50">
                          <td className="p-3 font-mono font-semibold text-emerald-700">{p.id_peserta}</td>
                          <td className="p-3 font-mono">{p.nik}</td>
                          <td className="p-3 font-medium">{p.nama_peserta}</td>
                          <td className="p-3">{p.kelas_rawat}</td>
                          <td className="p-3">
                            <span className="px-2.5 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                              {p.status_kepesertaan}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Kelola {currentConfig.label}</h2>
                <p className="text-xs text-slate-500 font-mono">
                  Tabel Fisik: {activeTab} | Primary Key: {currentConfig.pk}
                  {currentConfig.pk2 ? ` + ${currentConfig.pk2}` : ''}
                </p>
              </div>
              {editingRow && (
                <button
                  onClick={() => {
                    setEditingRow(null);
                    setFormData({});
                  }}
                  className="px-4 py-2 bg-slate-500 text-white text-xs font-semibold rounded-lg hover:bg-slate-600"
                >
                  Batal Mode Edit
                </button>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4"
            >
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600">
                {editingRow ? `✏️ Edit Data` : `➕ Tambah Data Baru ke ${activeTab}`}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {currentConfig.columns.map((col) => {
                  const isPkField = col.key === currentConfig.pk || col.key === currentConfig.pk2;
                  return (
                    <div key={col.key}>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {col.label}
                      </label>
                      {col.type === 'select' && col.options ? (
                        <select
                          value={formData[col.key] ?? col.options[0]}
                          onChange={(e) => handleInputChange(col.key, e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          {col.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={col.type || 'text'}
                          step={col.type === 'number' ? 'any' : undefined}
                          required={isPkField}
                          disabled={Boolean(editingRow && isPkField)}
                          placeholder={col.placeholder || ''}
                          value={formData[col.key] ?? ''}
                          onChange={(e) => handleInputChange(col.key, e.target.value)}
                          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow transition"
                >
                  {editingRow ? 'Simpan Perubahan (UPDATE)' : 'Simpan Data (INSERT)'}
                </button>
              </div>
            </form>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-800 text-white">
                      {currentConfig.columns.map((col) => (
                        <th key={col.key} className="p-3 font-medium whitespace-nowrap">
                          {col.label}
                        </th>
                      ))}
                      <th className="p-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={currentConfig.columns.length + 1} className="p-6 text-center text-slate-400">
                          Memuat data dari database...
                        </td>
                      </tr>
                    ) : rows.length === 0 ? (
                      <tr>
                        <td colSpan={currentConfig.columns.length + 1} className="p-6 text-center text-slate-400">
                          Belum ada data pada tabel ini.
                        </td>
                      </tr>
                    ) : (
                      rows.map((row, idx) => (
                        <tr key={idx} className="border-b hover:bg-slate-50">
                          {currentConfig.columns.map((col) => (
                            <td key={col.key} className="p-3 whitespace-nowrap">
                              {String(row[col.key] ?? '-')}
                            </td>
                          ))}
                          <td className="p-3 text-center whitespace-nowrap space-x-2">
                            <button
                              onClick={() => handleEdit(row)}
                              className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(row)}
                              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}