import { GoogleGenAI, Type } from "@google/genai";
import { CVData } from '../types';

// Helper to format the CV data into the text prompt format.
const formatCVDataForPrompt = (cvData: CVData): string => {
    const { personalData, education, workExperience, languageProficiency } = cvData;

    const formalEducationStrings = education
        .filter(edu => edu.isFormal)
        .map(edu => `- ${edu.degree || 'Gelar tidak ditentukan'}, ${edu.institutionName}, ${edu.graduationYear}`)
        .join('\n');

    const nonFormalEducationStrings = education
        .filter(edu => !edu.isFormal)
        .map(edu => `${edu.degree || 'Sertifikasi tidak ditentukan'}, ${edu.institutionName}, ${edu.graduationYear}`)
        .join('; ') || '-';

    const experienceStrings = workExperience.map(exp => {
        const startDate = exp.startDate ? new Date(exp.startDate) : null;
        
        const formatDateRange = () => {
            const start = startDate ? new Date(startDate).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'}) : "[Tanggal Mulai Kosong]";
            if (exp.endDate?.toLowerCase() === 'present' || exp.endDate?.toLowerCase() === 'saat ini') {
                return `${start} - Saat Ini`;
            }
            const end = exp.endDate ? new Date(exp.endDate).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'}) : "[Tanggal Selesai Kosong]";
            return `${start} - ${end}`;
        };
        
        return `
  TAHUN: ${startDate ? startDate.getFullYear() : '[Tahun tidak ada]'}
  Nama Kegiatan: ${exp.activityName || ''}
  Lokasi Kegiatan: ${exp.location}
  Pengguna Jasa: ${exp.clientName || ''}
  Nama Perusahaan Kegiatan: ${exp.companyName}
  Uraian Tugas:
    - ${exp.responsibilities.join('\n    - ')}
  Waktu Pelaksanaan: ${formatDateRange()}
  Posisi Penugasan: ${exp.jobTitle}
  Status Kepegawaian di Perusahaan Kegiatan: ${exp.employmentStatus}
  Surat Referensi: ${exp.referenceInfo || '-'}
    `}).join('\n\n---\n');

    return `Posisi yang diusulkan: ${personalData.proposedPosition}
Nama Perusahaan Anda: ${personalData.lastCompany}
Nama Lengkap Personil: ${personalData.fullName}
Tempat/Tanggal Lahir: ${personalData.placeOfBirth}, ${personalData.dateOfBirth ? new Date(personalData.dateOfBirth).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}

Pendidikan:
${formalEducationStrings || '-'}

Pendidikan Non Formal: ${nonFormalEducationStrings}

Penguasaan Bahasa:
  Bahasa Indonesia: ${languageProficiency.indonesia}
  Bahasa Inggris: ${languageProficiency.inggris}
  Bahasa Setempat: ${languageProficiency.setempat}

Pengalaman Kerja (untuk setiap pengalaman):
${experienceStrings}

Status Kepegawaian di Perusahaan ini (secara umum): Tidak Tetap

Pernyataan Integritas (pisah dengan baris baru):
Daftar riwayat hidup ini sesuai dengan kualifikasi dan pengalaman saya;
Saya akan melaksanakan penugasan sesuai dengan waktu yang telah dijadwalkan dalam proposal penawaran, kecuali terdapat permasalahan kesehatan yang mengakibatkan saya tidak bisa melaksanakan tugas;
Saya berjanji melaksanakan semua penugasan;
Saya bukan merupakan bagian dari tim yang menyusun Kerangka Acuan Kerja;
Saya akan memenuhi semua ketentuan Klausul 4 dan 5 pada IKP.

Penalti Pernyataan: Jika terdapat pengungkapan keterangan yang tidak benar secara sengaja atau sepatutnya diduga maka saya siap untuk digugurkan dari proses seleksi atau dikeluarkan jika sudah dipekerjakan.

Tanggal Penandatanganan: Bogor, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
Nama Penandatangan: ${personalData.fullName}
Posisi Penandatangan: ${personalData.proposedPosition}

Nama Penanggung Jawab Mengetahui: Syarifuddin, S.T
Jabatan Penanggung Jawab Mengetahui: Direktur Utama
`;
};

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        informasiUmum: {
            type: Type.OBJECT,
            properties: {
                posisiDiusulkan: { type: Type.STRING },
                namaPerusahaan: { type: Type.STRING },
                namaPersonil: { type: Type.STRING },
                tempatTanggalLahir: { type: Type.STRING },
            },
        },
        pendidikan: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    level: { type: Type.STRING },
                    jurusan: { type: Type.STRING },
                    institusi: { type: Type.STRING },
                    tahun: { type: Type.STRING },
                }
            }
        },
        pendidikanNonFormal: { type: Type.STRING },
        penguasaanBahasa: {
            type: Type.OBJECT,
            properties: {
                bahasaIndonesia: { type: Type.STRING },
                bahasaInggris: { type: Type.STRING },
                bahasaSetempat: { type: Type.STRING },
            },
        },
        pengalamanKerja: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    tahun: { type: Type.STRING },
                    namaKegiatan: { type: Type.STRING },
                    lokasi: { type: Type.STRING },
                    penggunaJasa: { type: Type.STRING },
                    namaPerusahaan: { type: Type.STRING },
                    uraianTugas: { type: Type.ARRAY, items: { type: Type.STRING } },
                    waktuPelaksanaan: { type: Type.STRING },
                    posisiPenugasan: { type: Type.STRING },
                    statusKepegawaian: { type: Type.STRING },
                    suratReferensi: { type: Type.STRING },
                }
            }
        },
        statusKepegawaianPerusahaanIni: { type: Type.STRING },
        pernyataanIntegritas: { type: Type.ARRAY, items: { type: Type.STRING } },
        penaltiPernyataan: { type: Type.STRING },
        penutup: {
            type: Type.OBJECT,
            properties: {
                tanggal: { type: Type.STRING },
                namaTandaTangan: { type: Type.STRING },
                posisiTandaTangan: { type: Type.STRING },
            }
        },
        mengetahui: {
            type: Type.OBJECT,
            properties: {
                perusahaan: { type: Type.STRING },
                namaMengetahui: { type: Type.STRING },
                jabatanMengetahui: { type: Type.STRING },
            }
        }
    }
};

export const generateCVJSON = async (cvData: CVData): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API key is missing. Please set the API_KEY environment variable.");
    }
    const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

    const cvDataAsText = formatCVDataForPrompt(cvData);

    const prompt = `
Anda adalah seorang pembuat CV profesional. Saya akan memberikan data-data yang diperlukan untuk membuat "DAFTAR RIwayat HIDUP" sesuai dengan format tabel yang terlampir pada "Contoh CV.docx" yang Anda miliki.

Hasil yang Anda berikan harus dalam format JSON yang terstruktur. Pastikan setiap bagian data CV dipisahkan dengan jelas sesuai dengan nomor urut yang ada di contoh (1-9) dan sub-bagian di dalamnya.

Perhatikan struktur dan penamaan kunci (key) dalam JSON agar sesuai dengan item-item dalam contoh CV, seperti "Posisi yang diusulkan", "Nama Perusahaan", "Nama Personil", "Pendidikan", "Pengalaman Kerja", dll.

Untuk "Pengalaman Kerja", setiap entri pengalaman harus menjadi objek terpisah dalam sebuah array, dan setiap objek pengalaman harus memiliki kunci seperti "Nama Kegiatan", "Lokasi", "Pengguna Jasa", "Nama Perusahaan", "Uraian Tugas" (sebagai array string), "Waktu Pelaksanaan", "Posisi Penugasan", "Status Kepegawaian di Perusahaan", dan "Surat Referensi dari Pengguna Jasa".

Untuk bagian deklarasi di akhir, berikan juga sebagai string.

Berikut adalah data yang harus Anda ubah ke format JSON:

--- DATA START ---
${cvDataAsText}
--- DATA END ---
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: responseSchema,
            },
        });
        
        const jsonObject = JSON.parse(response.text);
        return JSON.stringify(jsonObject, null, 2);

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate CV JSON from AI service.");
    }
};