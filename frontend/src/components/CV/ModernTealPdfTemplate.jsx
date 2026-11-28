import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    color: '#1e293b',
    backgroundColor: '#ffffff',
  },
  headerBanner: {
    backgroundColor: '#0f766e', // Deep Teal
    color: '#ffffff',
    padding: 24,
    borderBottomWidth: 4,
    borderBottomColor: '#f97316', // Orange accent
  },
  name: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  headline: {
    fontSize: 11,
    color: '#fed7aa', // Light orange
    marginTop: 3,
    fontFamily: 'Helvetica-Bold',
  },
  headerContact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 12,
    fontSize: 8.5,
    color: '#ccfbf1',
  },
  layout: {
    flexDirection: 'row',
    padding: 20,
    gap: 18,
  },
  leftCol: {
    width: '32%',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 6,
  },
  rightCol: {
    width: '68%',
    paddingLeft: 4,
  },
  sectionTitleSide: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#0f766e',
    textTransform: 'uppercase',
    borderBottomWidth: 1.5,
    borderBottomColor: '#f97316',
    paddingBottom: 3,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  sectionTitleMain: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#0f766e',
    textTransform: 'uppercase',
    borderBottomWidth: 1.5,
    borderBottomColor: '#f97316',
    paddingBottom: 3,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  contactItem: {
    marginBottom: 6,
  },
  contactLabel: {
    fontSize: 7.5,
    color: '#64748b',
    textTransform: 'uppercase',
  },
  contactVal: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
  },
  skillPill: {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
  },
  summaryBox: {
    backgroundColor: '#fff7ed', // Subtle orange
    borderLeftWidth: 3,
    borderLeftColor: '#ea580c',
    padding: 8,
    marginBottom: 12,
    borderRadius: 4,
  },
  summaryText: {
    fontSize: 9,
    color: '#334155',
    lineHeight: 1.4,
  },
  expBlock: {
    marginBottom: 10,
  },
  expRole: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
  },
  expCompany: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#ea580c',
  },
  expPeriod: {
    fontSize: 8,
    color: '#64748b',
    marginBottom: 3,
  },
  expDesc: {
    fontSize: 8.5,
    color: '#334155',
    lineHeight: 1.35,
  },
});

export const ModernTealPdfDocument = ({ data }) => {
  const d = data || {};
  const experiences = d.experiences || [];
  const educations = d.educations || [];
  const certifications = d.certifications || [];
  const skills = Array.isArray(d.skills) ? d.skills : (d.skills || '').split(',').map(s => s.trim()).filter(Boolean);

  return (
    <Document title={`CV Modern Teal - ${d.fullName || 'Pelamar'}`} author="Loker Subang Reborn">
      <Page size="A4" style={styles.page}>
        {/* Teal & Orange Top Banner */}
        <View style={styles.headerBanner}>
          <Text style={styles.name}>{d.fullName || 'Nama Lengkap Anda'}</Text>
          {d.headline && <Text style={styles.headline}>{d.headline}</Text>}
          <View style={styles.headerContact}>
            {d.email && <Text>✉ {d.email}</Text>}
            {d.phone && <Text>☎ {d.phone}</Text>}
            {d.location && <Text>⚲ {d.location}</Text>}
          </View>
        </View>

        <View style={styles.layout}>
          {/* Left Column */}
          <View style={styles.leftCol}>
            <Text style={styles.sectionTitleSide}>Keahlian</Text>
            <View style={{ marginBottom: 12 }}>
              {skills.map((skill, idx) => (
                <Text key={idx} style={styles.skillPill}>{skill}</Text>
              ))}
            </View>

            <Text style={styles.sectionTitleSide}>Pendidikan</Text>
            {educations.map((edu, idx) => (
              <View key={idx} style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#0f172a' }}>{edu.degree}</Text>
                <Text style={{ fontSize: 8.5, color: '#0f766e', fontFamily: 'Helvetica-Bold' }}>{edu.school}</Text>
                <Text style={{ fontSize: 7.5, color: '#64748b' }}>{edu.period}</Text>
              </View>
            ))}

            {certifications.length > 0 && (
              <>
                <Text style={styles.sectionTitleSide}>Sertifikasi</Text>
                {certifications.map((cert, idx) => (
                  <View key={idx} style={{ marginBottom: 6 }}>
                    <Text style={{ fontSize: 8.5, fontFamily: 'Helvetica-Bold', color: '#0f172a' }}>{cert.name}</Text>
                    <Text style={{ fontSize: 7.5, color: '#64748b' }}>{cert.issuer} ({cert.year})</Text>
                  </View>
                ))}
              </>
            )}
          </View>

          {/* Right Column */}
          <View style={styles.rightCol}>
            {d.summary && (
              <View style={styles.summaryBox}>
                <Text style={styles.summaryText}>{d.summary}</Text>
              </View>
            )}

            <Text style={styles.sectionTitleMain}>Pengalaman Kerja</Text>
            {experiences.map((exp, idx) => (
              <View key={idx} style={styles.expBlock}>
                <Text style={styles.expRole}>{exp.role}</Text>
                <Text style={styles.expCompany}>{exp.company}</Text>
                <Text style={styles.expPeriod}>{exp.period}</Text>
                {exp.description && <Text style={styles.expDesc}>{exp.description}</Text>}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
};

