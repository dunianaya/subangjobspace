import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { DEFAULT_AVATAR } from './defaultAvatar';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#111827', // Dominan Hitam
    backgroundColor: '#ffffff',
  },
  layout: {
    flexDirection: 'row',
    minHeight: '100%',
  },
  leftCol: {
    width: '32%',
    backgroundColor: '#f8fafc',
    padding: 20,
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
  },
  rightCol: {
    width: '68%',
    padding: 24,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  photo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    objectFit: 'cover',
    borderWidth: 2,
    borderColor: '#374151',
  },
  sectionTitleSide: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#000000', // Hitam pekat
    textTransform: 'uppercase',
    borderBottomWidth: 1,
    borderBottomColor: '#111827',
    paddingBottom: 3,
    marginBottom: 8,
    marginTop: 10,
    letterSpacing: 0.5,
  },
  sectionTitleMain: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#000000', // Hitam pekat
    textTransform: 'uppercase',
    borderBottomWidth: 1.5,
    borderBottomColor: '#111827',
    paddingBottom: 3,
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  contactItem: {
    marginBottom: 8,
  },
  contactLabel: {
    fontSize: 7.5,
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  contactVal: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#111827', // Hitam
    marginTop: 1,
  },
  skillPill: {
    backgroundColor: '#ffffff',
    borderWidth: 0.5,
    borderColor: '#cbd5e1',
    color: '#111827', // Hitam
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 3,
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
  },
  headerName: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#000000', // Hitam pekat
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerHeadline: {
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    color: '#374151', // Hitam / Abu gelap
    marginTop: 2,
    marginBottom: 10,
  },
  summaryText: {
    fontSize: 8.5,
    color: '#1f2937', // Hitam
    lineHeight: 1.45,
    textAlign: 'justify',
    marginBottom: 14,
  },
  expBlock: {
    marginBottom: 10,
  },
  expHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  expRole: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#000000', // Hitam
  },
  expPeriod: {
    fontSize: 8,
    color: '#4b5563',
  },
  expCompany: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#1f2937', // Hitam
    marginBottom: 2,
  },
  expDesc: {
    fontSize: 8.5,
    color: '#374151', // Hitam
    lineHeight: 1.4,
  },
});

export const ModernExecutiveDocument = ({ data }) => {
  const d = data || {};
  const experiences = d.experiences || [];
  const educations = d.educations || [];
  const certifications = d.certifications || [];
  const skills = Array.isArray(d.skills)
    ? d.skills
    : (d.skills || '').split(',').map((s) => s.trim()).filter(Boolean);

  const photoSource = d.photoUrl && d.photoUrl.trim() !== '' ? d.photoUrl : DEFAULT_AVATAR;

  return (
    <Document title={`CV Modern Executive - ${d.fullName || 'Pelamar'}`} author="Subang Job Space">
      <Page size="A4" style={styles.page}>
        <View style={styles.layout}>
          {/* Left Column (Sidebar dengan Foto) */}
          <View style={styles.leftCol}>
            {/* Foto Profil / Pas Foto */}
            <View style={styles.photoContainer}>
              <Image src={photoSource} style={styles.photo} />
            </View>

            {/* Kontak */}
            <Text style={styles.sectionTitleSide}>Kontak</Text>
            {d.email && (
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactVal}>{d.email}</Text>
              </View>
            )}
            {d.phone && (
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>Telepon / WhatsApp</Text>
                <Text style={styles.contactVal}>{d.phone}</Text>
              </View>
            )}
            {d.location && (
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>Domisili</Text>
                <Text style={styles.contactVal}>{d.location}</Text>
              </View>
            )}

            {/* Keahlian */}
            {skills.length > 0 && (
              <>
                <Text style={styles.sectionTitleSide}>Keahlian</Text>
                <View style={{ marginBottom: 10 }}>
                  {skills.map((skill, idx) => (
                    <Text key={idx} style={styles.skillPill}>{skill}</Text>
                  ))}
                </View>
              </>
            )}

            {/* Pendidikan */}
            {educations.length > 0 && (
              <>
                <Text style={styles.sectionTitleSide}>Pendidikan</Text>
                {educations.map((edu, idx) => (
                  <View key={idx} style={{ marginBottom: 8 }}>
                    <Text style={{ fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: '#000000' }}>
                      {edu.degree}
                    </Text>
                    <Text style={{ fontSize: 8, color: '#374151' }}>{edu.school}</Text>
                    <Text style={{ fontSize: 7.5, color: '#6b7280' }}>{edu.period}</Text>
                  </View>
                ))}
              </>
            )}
          </View>

          {/* Right Column (Isi Utama) */}
          <View style={styles.rightCol}>
            <View style={{ borderBottomWidth: 1, borderBottomColor: '#111827', paddingBottom: 6, marginBottom: 12 }}>
              <Text style={styles.headerName}>{d.fullName || 'Nama Lengkap Anda'}</Text>
              {d.headline && <Text style={styles.headerHeadline}>{d.headline}</Text>}
            </View>

            {/* Ringkasan Profil */}
            {d.summary && (
              <View>
                <Text style={styles.sectionTitleMain}>Ringkasan Profesional</Text>
                <Text style={styles.summaryText}>{d.summary}</Text>
              </View>
            )}

            {/* Pengalaman Kerja */}
            {experiences.length > 0 && (
              <View>
                <Text style={styles.sectionTitleMain}>Pengalaman Kerja</Text>
                {experiences.map((exp, idx) => (
                  <View key={idx} style={styles.expBlock}>
                    <View style={styles.expHeader}>
                      <Text style={styles.expRole}>{exp.role}</Text>
                      <Text style={styles.expPeriod}>{exp.period}</Text>
                    </View>
                    <Text style={styles.expCompany}>{exp.company}</Text>
                    {exp.description && <Text style={styles.expDesc}>{exp.description}</Text>}
                  </View>
                ))}
              </View>
            )}

            {/* Sertifikasi */}
            {certifications.length > 0 && (
              <View style={{ marginTop: 6 }}>
                <Text style={styles.sectionTitleMain}>Sertifikasi</Text>
                {certifications.map((cert, idx) => (
                  <View key={idx} style={{ marginBottom: 6 }}>
                    <View style={styles.expHeader}>
                      <Text style={{ fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: '#000000' }}>
                        {cert.name}
                      </Text>
                      <Text style={{ fontSize: 8, color: '#6b7280' }}>{cert.year}</Text>
                    </View>
                    <Text style={{ fontSize: 8, color: '#374151' }}>{cert.issuer}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </Page>
    </Document>
  );
};

export const ModernExecutivePdfDocument = ModernExecutiveDocument;
export default ModernExecutiveDocument;


