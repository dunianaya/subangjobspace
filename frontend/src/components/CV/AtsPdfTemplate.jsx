import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    lineHeight: 1.4,
    color: '#111827', // Dominan Hitam
    backgroundColor: '#ffffff',
  },
  header: {
    borderBottomWidth: 1.5,
    borderBottomColor: '#111827', // Hitam pekat
    paddingBottom: 8,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#000000', // Hitam
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headline: {
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    color: '#1f2937', // Hitam pekat
    marginTop: 2,
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    fontSize: 9,
    color: '#374151', // Abu-abu gelap / Hitam
    gap: 10,
  },
  section: {
    marginTop: 10,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#000000', // Hitam pekat
    textTransform: 'uppercase',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    paddingBottom: 2,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  summaryText: {
    fontSize: 9,
    color: '#1f2937', // Hitam
    textAlign: 'justify',
    lineHeight: 1.45,
  },
  itemBlock: {
    marginBottom: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  itemRole: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#000000', // Hitam
  },
  itemPeriod: {
    fontSize: 8.5,
    color: '#4b5563',
    fontFamily: 'Helvetica-Oblique',
  },
  itemCompany: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#1f2937', // Hitam
    marginBottom: 2,
  },
  itemDesc: {
    fontSize: 8.5,
    color: '#374151', // Hitam
    lineHeight: 1.4,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  skillBadge: {
    backgroundColor: '#f3f4f6',
    borderWidth: 0.5,
    borderColor: '#d1d5db',
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#111827', // Hitam
  },
});

export const AtsPdfDocument = ({ data }) => {
  const d = data || {};
  const experiences = d.experiences || [];
  const educations = d.educations || [];
  const certifications = d.certifications || [];
  const skills = Array.isArray(d.skills)
    ? d.skills
    : (d.skills || '').split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <Document title={`CV ATS - ${d.fullName || 'Pelamar'}`} author="Subang Job Space">
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{d.fullName || 'Nama Lengkap Anda'}</Text>
          {d.headline && <Text style={styles.headline}>{d.headline}</Text>}
          <View style={styles.contactRow}>
            {d.email && <Text>Email: {d.email}</Text>}
            {d.phone && <Text>• Telp: {d.phone}</Text>}
            {d.location && <Text>• Domisili: {d.location}</Text>}
          </View>
        </View>

        {/* Ringkasan */}
        {d.summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ringkasan Profesional</Text>
            <Text style={styles.summaryText}>{d.summary}</Text>
          </View>
        )}

        {/* Pengalaman Kerja */}
        {experiences.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pengalaman Kerja</Text>
            {experiences.map((exp, idx) => (
              <View key={idx} style={styles.itemBlock}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemRole}>{exp.role || 'Posisi'}</Text>
                  <Text style={styles.itemPeriod}>{exp.period || ''}</Text>
                </View>
                <Text style={styles.itemCompany}>{exp.company || 'Nama Perusahaan'}</Text>
                {exp.description && <Text style={styles.itemDesc}>{exp.description}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Pendidikan */}
        {educations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pendidikan</Text>
            {educations.map((edu, idx) => (
              <View key={idx} style={styles.itemBlock}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemRole}>{edu.degree || 'Jurusan'}</Text>
                  <Text style={styles.itemPeriod}>{edu.period || ''}</Text>
                </View>
                <Text style={styles.itemCompany}>{edu.school || 'Sekolah / Universitas'}</Text>
                {edu.description && <Text style={styles.itemDesc}>{edu.description}</Text>}
              </View>
            ))}
          </View>
        )}

        {/* Keahlian */}
        {skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Keahlian & Kompetensi</Text>
            <View style={styles.skillsWrap}>
              {skills.map((skill, idx) => (
                <Text key={idx} style={styles.skillBadge}>{skill}</Text>
              ))}
            </View>
          </View>
        )}

        {/* Sertifikasi */}
        {certifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sertifikasi</Text>
            {certifications.map((cert, idx) => (
              <View key={idx} style={styles.itemBlock}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemRole}>{cert.name}</Text>
                  <Text style={styles.itemPeriod}>{cert.year}</Text>
                </View>
                <Text style={styles.itemDesc}>{cert.issuer}</Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};
