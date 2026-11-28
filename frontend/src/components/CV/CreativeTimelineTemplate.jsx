import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { DEFAULT_AVATAR } from './defaultAvatar';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#111827', // Dominan Hitam
    backgroundColor: '#ffffff',
    padding: 32,
    lineHeight: 1.4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    paddingBottom: 16,
    marginBottom: 16,
    gap: 16,
  },
  photo: {
    width: 76,
    height: 76,
    borderRadius: 8,
    objectFit: 'cover',
    borderWidth: 1.5,
    borderColor: '#000000',
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  headline: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#1f2937',
    marginTop: 2,
    marginBottom: 6,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    fontSize: 8.5,
    color: '#374151',
  },
  contactItem: {
    fontFamily: 'Helvetica',
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    borderBottomWidth: 1.2,
    borderBottomColor: '#111827',
    paddingBottom: 2,
    marginTop: 12,
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 9,
    color: '#1f2937',
    lineHeight: 1.45,
    marginBottom: 6,
  },
  timelineContainer: {
    marginLeft: 6,
    borderLeftWidth: 1.5,
    borderLeftColor: '#111827',
    paddingLeft: 12,
    paddingTop: 2,
  },
  timelineItem: {
    position: 'relative',
    marginBottom: 12,
  },
  role: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
  },
  companyPeriodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8.5,
    color: '#374151',
    marginTop: 1,
    marginBottom: 3,
  },
  company: {
    fontFamily: 'Helvetica-Bold',
    color: '#1f2937',
  },
  period: {
    fontFamily: 'Helvetica-Oblique',
    color: '#4b5563',
  },
  descText: {
    fontSize: 8.5,
    color: '#1f2937',
    lineHeight: 1.4,
  },
  eduItem: {
    marginBottom: 8,
  },
  degree: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
  },
  schoolRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8.5,
    color: '#374151',
    marginTop: 1,
  },
  school: {
    fontFamily: 'Helvetica',
    color: '#1f2937',
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 4,
  },
  skillBadge: {
    borderWidth: 1,
    borderColor: '#111827',
    borderRadius: 3,
    paddingVertical: 2,
    paddingHorizontal: 6,
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#000000',
    backgroundColor: '#f9fafb',
  },
});

export const CreativeTimelineDocument = ({ data }) => {
  const d = data || {};
  const photoSource = d.photoUrl && d.photoUrl.trim() !== '' ? d.photoUrl : DEFAULT_AVATAR;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header with Photo & Details */}
        <View style={styles.header}>
          <Image src={photoSource} style={styles.photo} />
          <View style={styles.headerText}>
            <Text style={styles.name}>{d.fullName || 'Nama Lengkap'}</Text>
            {d.headline && <Text style={styles.headline}>{d.headline}</Text>}
            <View style={styles.contactRow}>
              {d.phone && <Text style={styles.contactItem}>WhatsApp: {d.phone}</Text>}
              {d.email && <Text style={styles.contactItem}>Email: {d.email}</Text>}
              {d.location && <Text style={styles.contactItem}>Domisili: {d.location}</Text>}
            </View>
          </View>
        </View>

        {/* Professional Summary */}
        {d.summary && (
          <View>
            <Text style={styles.sectionTitle}>Ringkasan Profesional</Text>
            <Text style={styles.summaryText}>{d.summary}</Text>
          </View>
        )}

        {/* Work Experiences (Timeline) */}
        {d.experiences && d.experiences.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Pengalaman Kerja & Proyek</Text>
            <View style={styles.timelineContainer}>
              {d.experiences.map((exp, idx) => (
                <View key={idx} style={styles.timelineItem}>
                  <Text style={styles.role}>{exp.role || 'Posisi Jabatan'}</Text>
                  <View style={styles.companyPeriodRow}>
                    <Text style={styles.company}>{exp.company || 'Perusahaan'}</Text>
                    <Text style={styles.period}>{exp.period || '-'}</Text>
                  </View>
                  {exp.description && <Text style={styles.descText}>{exp.description}</Text>}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Education */}
        {d.educations && d.educations.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Riwayat Pendidikan</Text>
            {d.educations.map((edu, idx) => (
              <View key={idx} style={styles.eduItem}>
                <Text style={styles.degree}>{edu.degree || 'Jurusan'}</Text>
                <View style={styles.schoolRow}>
                  <Text style={styles.school}>{edu.school || 'Sekolah / Perguruan Tinggi'}</Text>
                  <Text style={styles.period}>{edu.period || '-'}</Text>
                </View>
                {edu.description && (
                  <Text style={[styles.descText, { marginTop: 2 }]}>{edu.description}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Skills */}
        {d.skills && (
          <View>
            <Text style={styles.sectionTitle}>Keahlian & Kompetensi</Text>
            <View style={styles.skillsWrap}>
              {(Array.isArray(d.skills) ? d.skills : String(d.skills).split(',')).map((skill, idx) => {
                const s = typeof skill === 'string' ? skill.trim() : String(skill);
                if (!s) return null;
                return (
                  <View key={idx} style={styles.skillBadge}>
                    <Text>{s}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Certifications (if any) */}
        {d.certifications && d.certifications.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Sertifikasi & Pelatihan</Text>
            {d.certifications.map((cert, idx) => (
              <View key={idx} style={{ marginBottom: 4 }}>
                <Text style={styles.degree}>{cert.name}</Text>
                <Text style={styles.period}>
                  {cert.issuer} ({cert.year})
                </Text>
              </View>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
};

export default CreativeTimelineDocument;

