import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { DEFAULT_AVATAR } from './defaultAvatar';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 8.5,
    color: '#111827', // Dominan Hitam
    backgroundColor: '#ffffff',
    padding: 30,
    lineHeight: 1.35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    marginBottom: 14,
  },
  headerInfo: {
    flex: 1,
    paddingRight: 15,
  },
  name: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  headline: {
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    color: '#1f2937',
    marginTop: 3,
    marginBottom: 6,
  },
  contactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    fontSize: 8,
    color: '#374151',
  },
  contactItem: {
    fontFamily: 'Helvetica',
  },
  photo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    objectFit: 'cover',
    borderWidth: 1.5,
    borderColor: '#000000',
  },
  contentGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  mainColumn: {
    width: '64%',
  },
  sideColumn: {
    width: '36%',
    borderLeftWidth: 1,
    borderLeftColor: '#e5e7eb',
    paddingLeft: 16,
  },
  sectionTitle: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    borderBottomWidth: 1,
    borderBottomColor: '#111827',
    paddingBottom: 2,
    marginBottom: 8,
    marginTop: 6,
  },
  summaryText: {
    fontSize: 8.5,
    color: '#1f2937',
    lineHeight: 1.4,
    marginBottom: 10,
  },
  itemGroup: {
    marginBottom: 10,
  },
  roleText: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
  },
  companyPeriodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#374151',
    marginTop: 1,
    marginBottom: 2,
  },
  companyText: {
    fontFamily: 'Helvetica-Bold',
    color: '#1f2937',
  },
  periodText: {
    fontFamily: 'Helvetica-Oblique',
    color: '#4b5563',
  },
  descText: {
    fontSize: 8,
    color: '#1f2937',
    lineHeight: 1.35,
  },
  eduDegree: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
  },
  eduSchool: {
    fontSize: 8,
    color: '#1f2937',
    marginTop: 1,
  },
  eduPeriod: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Oblique',
    color: '#4b5563',
    marginBottom: 6,
  },
  skillsList: {
    gap: 4,
    marginTop: 2,
  },
  skillBadge: {
    backgroundColor: '#f3f4f6',
    borderWidth: 0.5,
    borderColor: '#9ca3af',
    borderRadius: 3,
    paddingVertical: 2.5,
    paddingHorizontal: 6,
    marginBottom: 3,
  },
  skillText: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
  },
});

export const MinimalistGridDocument = ({ data }) => {
  const d = data || {};
  const photoSource = d.photoUrl && d.photoUrl.trim() !== '' ? d.photoUrl : DEFAULT_AVATAR;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <Text style={styles.name}>{d.fullName || 'Nama Lengkap'}</Text>
            {d.headline && <Text style={styles.headline}>{d.headline}</Text>}
            <View style={styles.contactGrid}>
              {d.phone && <Text style={styles.contactItem}>WhatsApp: {d.phone}</Text>}
              {d.email && <Text style={styles.contactItem}>Email: {d.email}</Text>}
              {d.location && <Text style={styles.contactItem}>Lokasi: {d.location}</Text>}
            </View>
          </View>
          <Image src={photoSource} style={styles.photo} />
        </View>

        {/* 2-Column Swiss Grid Layout */}
        <View style={styles.contentGrid}>
          {/* Main Column (64%): Summary & Experience */}
          <View style={styles.mainColumn}>
            {d.summary && (
              <View>
                <Text style={styles.sectionTitle}>Profil Singkat</Text>
                <Text style={styles.summaryText}>{d.summary}</Text>
              </View>
            )}

            {d.experiences && d.experiences.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>Pengalaman Profesional</Text>
                {d.experiences.map((exp, idx) => (
                  <View key={idx} style={styles.itemGroup}>
                    <Text style={styles.roleText}>{exp.role || 'Posisi Jabatan'}</Text>
                    <View style={styles.companyPeriodRow}>
                      <Text style={styles.companyText}>{exp.company || 'Perusahaan'}</Text>
                      <Text style={styles.periodText}>{exp.period || '-'}</Text>
                    </View>
                    {exp.description && <Text style={styles.descText}>{exp.description}</Text>}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Side Column (36%): Education & Skills */}
          <View style={styles.sideColumn}>
            {d.educations && d.educations.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>Pendidikan</Text>
                {d.educations.map((edu, idx) => (
                  <View key={idx} style={{ marginBottom: 6 }}>
                    <Text style={styles.eduDegree}>{edu.degree || 'Jurusan'}</Text>
                    <Text style={styles.eduSchool}>{edu.school || 'Sekolah'}</Text>
                    <Text style={styles.eduPeriod}>{edu.period || '-'}</Text>
                  </View>
                ))}
              </View>
            )}

            {d.skills && (
              <View>
                <Text style={styles.sectionTitle}>Kompetensi / Skills</Text>
                <View style={styles.skillsList}>
                  {(Array.isArray(d.skills) ? d.skills : String(d.skills).split(',')).map((skill, idx) => {
                    const s = typeof skill === 'string' ? skill.trim() : String(skill);
                    if (!s) return null;
                    return (
                      <View key={idx} style={styles.skillBadge}>
                        <Text style={styles.skillText}>{s}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {d.certifications && d.certifications.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>Sertifikat</Text>
                {d.certifications.map((cert, idx) => (
                  <View key={idx} style={{ marginBottom: 4 }}>
                    <Text style={styles.eduDegree}>{cert.name}</Text>
                    <Text style={styles.eduPeriod}>{cert.issuer} ({cert.year})</Text>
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

export default MinimalistGridDocument;

