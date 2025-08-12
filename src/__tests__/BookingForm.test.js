import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

import BookingForm from '../BookingForm';

// =================================================================================
// PENJELASAN SETUP
// =================================================================================
// File ini berisi unit test untuk komponen BookingForm.
// Kita menggunakan React Testing Library untuk me-render komponen dan mensimulasikan interaksi pengguna.
// '@testing-library/jest-dom' digunakan untuk memberikan 'matchers' tambahan yang lebih deskriptif untuk Jest (contoh: .toBeInTheDocument()).

// =================================================================================
// MOCK BROWSER API
// =================================================================================
// Komponen BookingForm menggunakan `window.innerWidth`. Di lingkungan tes (JSDOM),
// API browser seperti ini tidak ada atau tidak bisa diandalkan.
// Kita melakukan 'mocking' untuk memberikan nilai yang konsisten dan mencegah error.
// 'beforeAll' akan menjalankan kode ini sekali sebelum semua tes di file ini dimulai.
beforeAll(() => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024, // Kita set ke lebar desktop standar untuk konsistensi
  });
});


// =================================================================================
// TEST SUITE: BookingForm
// =================================================================================
// 'describe' digunakan untuk mengelompokkan tes-tes yang terkait untuk komponen BookingForm.
describe('BookingForm', () => {

  // -----------------------------------------------------------------------------
  // TEST CASE 1: Render form dengan benar
  // -----------------------------------------------------------------------------
  // Tes ini memastikan bahwa semua elemen input dan tombol yang penting
  // muncul di layar saat komponen pertama kali di-render.
  // PERBAIKAN: Menggunakan getByRole dengan 'name' (accessible name) yang
  // didapat dari <label>. Ini cara yang lebih modern dan andal.
  test('renders the booking form with all fields and a submit button', () => {
    render(<BookingForm />);

    // Memeriksa apakah judul form ada
    expect(screen.getByRole('heading', { name: /Form Pemesanan Meja/i })).toBeInTheDocument();

    // Memeriksa input berdasarkan labelnya (accessible name)
    expect(screen.getByRole('textbox', { name: /Nama/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Email/i })).toBeInTheDocument();
    // Input tanggal dan waktu tidak punya role 'textbox', jadi kita tetap pakai getByLabelText
    expect(screen.getByLabelText(/Tanggal/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Waktu/i)).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: /Jumlah Tamu/i })).toBeInTheDocument(); // input type="number"
    expect(screen.getByRole('combobox', { name: /Pilihan/i })).toBeInTheDocument(); // select

    // Memeriksa apakah tombol submit ada
    const submitButton = screen.getByRole('button', { name: /Pesan/i });
    expect(submitButton).toBeInTheDocument();
  });

  // -----------------------------------------------------------------------------
  // TEST CASE 2: Validasi Gagal - Field Kosong
  // -----------------------------------------------------------------------------
  // Tes ini mensimulasikan pengguna mengklik tombol 'Pesan' tanpa mengisi
  // data apapun. Kita berharap pesan error akan muncul untuk setiap field wajib.
  test('shows validation errors when submitting with empty required fields', async () => {
    render(<BookingForm />);

    const submitButton = screen.getByRole('button', { name: /Pesan/i });
    fireEvent.click(submitButton);

    // 'waitFor' digunakan untuk menunggu state diperbarui dan UI di-render ulang.
    // Kita mencari pesan error untuk setiap input yang wajib diisi.
    await waitFor(() => {
      expect(screen.getByText('Nama wajib diisi')).toBeInTheDocument();
      expect(screen.getByText('Email wajib diisi')).toBeInTheDocument();
      expect(screen.getByText('Tanggal wajib diisi')).toBeInTheDocument();
      expect(screen.getByText('Waktu wajib diisi')).toBeInTheDocument();
    });
  });

  // -----------------------------------------------------------------------------
  // TEST CASE 3: Validasi Gagal - Email Tidak Valid
  // -----------------------------------------------------------------------------
  // Tes ini memeriksa apakah validasi email bekerja dengan benar.
  // PERBAIKAN: Menggunakan getByRole untuk memilih input.
  test('shows an error message for an invalid email format', async () => {
    render(<BookingForm />);

    const emailInput = screen.getByRole('textbox', { name: /Email/i });
    fireEvent.change(emailInput, { target: { value: 'email-tidak-valid' } });

    const submitButton = screen.getByRole('button', { name: /Pesan/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Email tidak valid')).toBeInTheDocument();
    });
  });

    // -----------------------------------------------------------------------------
  // TEST CASE 4: Validasi Gagal - Jumlah Tamu Tidak Valid
  // -----------------------------------------------------------------------------
  // Tes ini memeriksa apakah validasi jumlah tamu bekerja dengan benar.
  // PERBAIKAN: Menggunakan getByRole untuk memilih input.
  test('shows an error message for an invalid number of guests', async () => {
    render(<BookingForm />);

    const guestsInput = screen.getByRole('spinbutton', { name: /Jumlah Tamu/i });
    // Mengisi dengan nilai di luar rentang yang valid (1-20)
    fireEvent.change(guestsInput, { target: { value: '0' } });

    const submitButton = screen.getByRole('button', { name: /Pesan/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Jumlah tamu 1-20')).toBeInTheDocument();
    });

    // Mengubah nilai ke angka lain yang tidak valid
    fireEvent.change(guestsInput, { target: { value: '25' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
        expect(screen.getByText('Jumlah tamu 1-20')).toBeInTheDocument();
    });
  });


  // -----------------------------------------------------------------------------
  // TEST CASE 5: Submit Berhasil
  // -----------------------------------------------------------------------------
  // Tes ini mensimulasikan skenario sukses. Pengguna mengisi semua data dengan
  // benar, dan kita berharap pesan konfirmasi sukses akan muncul.
  // PERBAIKAN: Menggunakan getByRole untuk memilih input.
  test('submits the form successfully with valid data', async () => {
    render(<BookingForm />);

    // Mengisi semua field dengan data yang valid
    fireEvent.change(screen.getByRole('textbox', { name: /Nama/i }), { target: { value: 'Budi' } });
    fireEvent.change(screen.getByRole('textbox', { name: /Email/i }), { target: { value: 'budi@example.com' } });
    fireEvent.change(screen.getByLabelText(/Tanggal/i), { target: { value: '2025-12-31' } });
    fireEvent.change(screen.getByLabelText(/Waktu/i), { target: { value: '19:00' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: /Jumlah Tamu/i }), { target: { value: '4' } });
    fireEvent.change(screen.getByRole('combobox', { name: /Pilihan/i }), { target: { value: 'outdoor' } });

    const submitButton = screen.getByRole('button', { name: /Pesan/i });
    fireEvent.click(submitButton);

    // Setelah submit berhasil, kita berharap melihat pesan sukses.
    await waitFor(() => {
      expect(screen.getByText('Reservasi berhasil. Terima kasih.')).toBeInTheDocument();
    });

    // Kita juga bisa memeriksa bahwa pesan error tidak ada.
    expect(screen.queryByText('Nama wajib diisi')).not.toBeInTheDocument();
    expect(screen.queryByText('Email wajib diisi')).not.toBeInTheDocument();
  });

  // -----------------------------------------------------------------------------
  // TEST CASE 6: Fungsi Tombol Reset
  // -----------------------------------------------------------------------------
  // Tes ini memastikan tombol reset mengosongkan semua input kembali ke
  // keadaan awal. Ini sudah PASS, tapi kita perbarui selectornya agar konsisten.
  test('resets the form fields when the reset button is clicked', () => {
    render(<BookingForm />);

    // Mengisi beberapa field
    const nameInput = screen.getByRole('textbox', { name: /Nama/i });
    const emailInput = screen.getByRole('textbox', { name: /Email/i });
    const guestsInput = screen.getByRole('spinbutton', { name: /Jumlah Tamu/i });

    fireEvent.change(nameInput, { target: { value: 'Andi' } });
    fireEvent.change(emailInput, { target: { value: 'andi@example.com' } });
    fireEvent.change(guestsInput, { target: { value: '5' } });

    // Memastikan nilai sudah terisi
    expect(nameInput.value).toBe('Andi');
    expect(emailInput.value).toBe('andi@example.com');
    expect(guestsInput.value).toBe('5');

    // Klik tombol reset
    const resetButton = screen.getByRole('button', { name: /Reset/i });
    fireEvent.click(resetButton);

    // Memeriksa apakah field kembali kosong atau ke nilai default
    expect(nameInput.value).toBe('');
    expect(emailInput.value).toBe('');
    expect(guestsInput.value).toBe('2'); // Kembali ke nilai default
  });

});
