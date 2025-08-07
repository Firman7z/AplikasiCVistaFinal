import React from 'react';
import { CVData } from './types';

export const AppTitle = "CVista – Smart CV Generator";

export const DEFAULT_CV_DATA: CVData = {
  personalData: {
    fullName: '',
    placeOfBirth: '',
    dateOfBirth: '',
    nationality: '',
    proposedPosition: '',
    lastCompany: '',
    email: '',
    phone: '',
    address: '',
    profileSummary: '',
  },
  education: [],
  workExperience: [],
  skills: [],
  languageProficiency: {
    indonesia: 'Baik (Aktif dan Pasif)',
    inggris: '',
    setempat: '',
  },
  integrityStatement: [
    "Daftar riwayat hidup ini sesuai dengan kualifikasi dan pengalaman saya;",
    "Saya akan melaksanakan penugasan sesuai dengan waktu yang telah dijadwalkan dalam proposal penawaran, kecuali terdapat permasalahan kesehatan yang mengakibatkan saya tidak bisa melaksanakan tugas;",
    "Saya berjanji melaksanakan semua penugasan;",
    "Saya bukan merupakan bagian dari tim yang menyusun Kerangka Acuan Kerja;",
    "Saya akan memenuhi semua ketentuan Klausul 4 dan 5 pada IKP."
  ],
  penaltyStatement: "Jika terdapat pengungkapan keterangan yang tidak benar secara sengaja atau sepatutnya diduga maka saya siap untuk digugurkan dari proses seleksi atau dikeluarkan jika sudah dipekerjakan.",
  closingSignature: {
    date: '',
    name: '',
    position: '',
  },
  approverSignature: {
    company: '',
    name: '',
    position: '',
  }
};