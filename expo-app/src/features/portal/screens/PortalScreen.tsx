import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, TextInput, View } from "react-native";
import { Download, Factory, Globe, Package, Plus, ShieldCheck, Sparkles, Truck } from "lucide-react-native";
import { analyzeMaterialScrap } from "@services/geminiService";
import type { MaterialAnalysis } from "@services/geminiService";
import type { PortalTab } from "@core/types";
import { BodyText, GlassCard, Heading, MonoText, Screen } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

export function PortalScreen() {
  const [activeTab, setActiveTab] = useState<PortalTab>("Manufacturer");
  const [scrapDesc, setScrapDesc] = useState("");
  const [analysis, setAnalysis] = useState<MaterialAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  async function handleAnalyze() {
    if (!scrapDesc.trim()) {
      setStatusMessage("Add a scrap description first so Material AI has something to evaluate.");
      return;
    }

    setIsAnalyzing(true);
    setStatusMessage("");

    try {
      const result = await analyzeMaterialScrap(scrapDesc);
      setAnalysis(result);
      setStatusMessage("Material AI completed the analysis.");
    } catch (error: any) {
      setAnalysis(null);
      setStatusMessage(error?.message || "Material AI could not complete the analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function showPreview(actionLabel: string) {
    Alert.alert("Preview Action", `${actionLabel} is visible in Expo Go as a guided preview and can be connected to the live workflow next.`);
  }

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View>
          <Heading style={{ fontSize: 42, lineHeight: 42 }}>EkoKintsugi OS</Heading>
          <BodyText style={{ marginTop: 8 }}>The circular economy operating system for footwear.</BodyText>
        </View>
        <View style={styles.tabRow}>
          {(["Manufacturer", "Admin", "EU Distribution"] as PortalTab[]).map((tab) => (
            <Pressable key={tab} onPress={() => setActiveTab(tab)} style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}>
              <MonoText style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>{tab}</MonoText>
            </Pressable>
          ))}
        </View>
      </View>

      {activeTab === "Manufacturer" ? (
        <View style={{ gap: 16 }}>
          <GlassCard>
            <View style={styles.cardHeader}>
              <Heading style={{ fontSize: 28, lineHeight: 28 }}>Scrap Intake Logging</Heading>
              <Pressable style={styles.inlineButton} onPress={() => showPreview("New batch creation")}>
                <Plus size={16} color={colors.gold} />
                <MonoText style={{ color: colors.gold, fontSize: 10 }}>New Batch</MonoText>
              </Pressable>
            </View>
            {[
              { id: "SC-2026-001", source: "Kolkata Tannery", weight: 450, grade: "A", status: "Processing" },
              { id: "SC-2026-002", source: "Chennai Hub", weight: 1200, grade: "B", status: "Validated" },
              { id: "SC-2026-003", source: "Agra Factory", weight: 800, grade: "A", status: "Sheet Conversion" },
            ].map((row) => (
              <View key={row.id} style={styles.tableRow}>
                <MonoText style={{ color: colors.olive, fontSize: 9 }}>{row.id}</MonoText>
                <BodyText>{row.source}</BodyText>
                <BodyText style={{ color: colors.olive, fontFamily: "Manrope_700Bold" }}>{row.weight} kg</BodyText>
                <View style={styles.gradeBadge}>
                  <BodyText style={{ color: colors.olive }}>{row.grade}</BodyText>
                </View>
                <BodyText>{row.status}</BodyText>
              </View>
            ))}
          </GlassCard>

          <GlassCard>
            <Heading style={{ fontSize: 28, lineHeight: 28 }}>Production Pipeline</Heading>
            <View style={styles.metricGrid}>
              {[
                { label: "Stitching", count: 145, icon: Factory },
                { label: "Lasting", count: 82, icon: Package },
                { label: "QC Check", count: 34, icon: ShieldCheck },
                { label: "Dispatch", count: 12, icon: Truck },
              ].map((step) => (
                <View key={step.label} style={styles.pipelineCard}>
                  <step.icon size={18} color={colors.olive} />
                  <Heading style={{ fontSize: 28, lineHeight: 28, marginTop: 12 }}>{step.count}</Heading>
                  <MonoText style={{ color: "rgba(31,71,56,0.45)", fontSize: 9, marginTop: 6 }}>{step.label}</MonoText>
                </View>
              ))}
            </View>
          </GlassCard>

          <GlassCard style={{ backgroundColor: colors.ink }}>
            <View style={styles.row}>
              <Sparkles size={18} color={colors.gold} />
              <Heading style={{ fontSize: 28, lineHeight: 28, color: colors.gold }}>Material AI</Heading>
            </View>
            <TextInput
              value={scrapDesc}
              onChangeText={setScrapDesc}
              placeholder="Describe scrap material, for example 50kg off-cuts from Italian calf leather."
              placeholderTextColor="rgba(244,239,228,0.25)"
              multiline
              textAlignVertical="top"
              style={styles.darkTextArea}
            />
            <Pressable style={styles.analyzeButton} disabled={isAnalyzing} onPress={handleAnalyze}>
              {isAnalyzing ? <ActivityIndicator color={colors.ink} /> : <Sparkles size={16} color={colors.ink} />}
              <MonoText style={{ color: colors.ink, fontSize: 10 }}>{isAnalyzing ? "Analyzing..." : "Analyze Scrap"}</MonoText>
            </Pressable>

            {statusMessage ? (
              <View style={styles.statusCard}>
                <BodyText style={{ color: colors.cream }}>{statusMessage}</BodyText>
              </View>
            ) : null}

            {analysis ? (
              <View style={styles.analysisCard}>
                <AnalysisRow label="Grade" value={analysis.grade} />
                <AnalysisRow label="Recommendation" value={analysis.recommendedUse} />
                <AnalysisRow label="CO2 Potential" value={analysis.co2Potential} />
              </View>
            ) : null}
          </GlassCard>
        </View>
      ) : null}

      {activeTab === "Admin" ? (
        <View style={styles.metricGrid}>
          <PortalMetric title="Total Revenue (YTD)" value="Rs. 4.2 Cr" detail="+24% vs previous quarter" />
          <PortalMetric title="Customer Acquisition Cost" value="Rs. 1,450" detail="Target: Rs. 1,200" />
          <PortalMetric title="Buyback Rate" value="18.2%" detail="Circular loop healthy" />
        </View>
      ) : null}

      {activeTab === "EU Distribution" ? (
        <View style={{ gap: 16 }}>
          <GlassCard>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Heading style={{ fontSize: 30, lineHeight: 30 }}>EU Export Management</Heading>
                <BodyText style={{ marginTop: 8 }}>Inventory sync with the Germany warehouse partnership.</BodyText>
              </View>
              <View style={{ gap: 10 }}>
                <Pressable style={styles.portalAction} onPress={() => showPreview("CSV export")}>
                  <Download size={16} color={colors.olive} />
                  <MonoText style={{ color: colors.olive, fontSize: 10 }}>Export CSV</MonoText>
                </Pressable>
                <Pressable style={[styles.portalAction, { backgroundColor: colors.ink }]} onPress={() => showPreview("Inventory sync")}>
                  <Truck size={16} color={colors.cream} />
                  <MonoText style={{ color: colors.cream, fontSize: 10 }}>Sync Inventory</MonoText>
                </Pressable>
              </View>
            </View>
          </GlassCard>

          <GlassCard>
            <Heading style={{ fontSize: 22, lineHeight: 24 }}>Wholesale Validation</Heading>
            {[
              { label: "Origin Series (EUR 200)", value: "450 Units" },
              { label: "Regen Series (EUR 270)", value: "320 Units" },
              { label: "Infinite Series (EUR 350)", value: "180 Units" },
            ].map((row) => (
              <View key={row.label} style={styles.tableRow}>
                <BodyText>{row.label}</BodyText>
                <BodyText style={{ color: colors.olive, fontFamily: "Manrope_700Bold" }}>{row.value}</BodyText>
              </View>
            ))}
          </GlassCard>

          <GlassCard>
            <Heading style={{ fontSize: 22, lineHeight: 24 }}>Recent Shipments</Heading>
            {[
              { id: "EXP-DE-992", dest: "Hamburg, DE", date: "2026-04-05", status: "In Transit" },
              { id: "EXP-FR-102", dest: "Paris, FR", date: "2026-04-02", status: "Delivered" },
            ].map((ship) => (
              <View key={ship.id} style={styles.shipRow}>
                <View style={styles.row}>
                  <View style={styles.iconWrap}>
                    <Globe size={18} color={colors.olive} />
                  </View>
                  <View style={{ flexShrink: 1 }}>
                    <BodyText style={{ color: colors.olive, fontFamily: "Manrope_700Bold" }}>{ship.id}</BodyText>
                    <BodyText>{ship.dest} | {ship.date}</BodyText>
                  </View>
                </View>
                <MonoText style={{ color: "rgba(31,71,56,0.6)", fontSize: 9 }}>{ship.status}</MonoText>
              </View>
            ))}
          </GlassCard>
        </View>
      ) : null}
    </Screen>
  );
}

function AnalysisRow({ label, value }: { label: string; value?: string }) {
  return (
    <View style={styles.analysisRow}>
      <MonoText style={{ color: "rgba(244,239,228,0.4)", fontSize: 9 }}>{label}</MonoText>
      <BodyText style={{ color: colors.cream, flex: 1, textAlign: "right" }}>{value || "-"}</BodyText>
    </View>
  );
}

function PortalMetric({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <GlassCard style={{ flex: 1, minWidth: 220 }}>
      <MonoText style={{ color: "rgba(31,71,56,0.45)", fontSize: 9 }}>{title}</MonoText>
      <Heading style={{ fontSize: 34, lineHeight: 34, marginTop: 12 }}>{value}</Heading>
      <BodyText style={{ marginTop: 8 }}>{detail}</BodyText>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    gap: 16,
  },
  tabRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tabButton: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  tabButtonActive: {
    backgroundColor: colors.cloud,
  },
  tabLabel: {
    color: "rgba(31,71,56,0.45)",
    fontSize: 10,
  },
  tabLabelActive: {
    color: colors.olive,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
    flexWrap: "wrap",
  },
  inlineButton: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  tableRow: {
    borderTopWidth: 1,
    borderTopColor: "rgba(31,71,56,0.08)",
    paddingVertical: 12,
    gap: 4,
  },
  gradeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(31,71,56,0.08)",
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  pipelineCard: {
    flexBasis: "48%",
    flexGrow: 1,
    borderRadius: 18,
    backgroundColor: "rgba(31,71,56,0.04)",
    padding: 16,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    flexWrap: "wrap",
  },
  darkTextArea: {
    minHeight: 120,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.05)",
    color: colors.cream,
    padding: 16,
    marginTop: 16,
    fontFamily: "Manrope_500Medium",
    fontSize: 14,
  },
  analyzeButton: {
    minHeight: 48,
    borderRadius: 18,
    backgroundColor: colors.gold,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  statusCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 14,
  },
  analysisCard: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(217,165,58,0.3)",
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: 14,
    gap: 10,
  },
  analysisRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
  },
  portalAction: {
    minHeight: 44,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: colors.foam,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  shipRow: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(31,71,56,0.08)",
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "rgba(31,71,56,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
});
