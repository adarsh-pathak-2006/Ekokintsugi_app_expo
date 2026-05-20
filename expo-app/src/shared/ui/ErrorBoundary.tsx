import { Component, ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { BodyText, DarkCard, Heading, Screen } from "@shared/ui/primitives";
import { colors } from "@core/theme/theme";

type Props = {
  children: ReactNode;
};

type State = {
  error: Error | null;
};

export class AppErrorBoundary extends Component<Props, State> {
  state: State = {
    error: null,
  };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("App runtime error:", error);
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <Screen scroll={false} contentContainerStyle={{ flex: 1, justifyContent: "center" }}>
        <DarkCard>
          <View style={styles.wrap}>
            <Heading style={styles.title}>Runtime Error</Heading>
            <BodyText style={styles.copy}>
              The app crashed during render. The details below should help us fix the exact issue.
            </BodyText>
            <ScrollView style={styles.logBox} contentContainerStyle={styles.logContent}>
              <Text style={styles.logText}>
                {this.state.error.name}: {this.state.error.message}
                {"\n\n"}
                {this.state.error.stack || "No stack trace available."}
              </Text>
            </ScrollView>
          </View>
        </DarkCard>
      </Screen>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    gap: 14,
  },
  title: {
    color: colors.cream,
    fontSize: 30,
    lineHeight: 32,
  },
  copy: {
    color: "rgba(244,239,228,0.76)",
  },
  logBox: {
    maxHeight: 340,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  logContent: {
    padding: 14,
  },
  logText: {
    color: colors.cream,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: "SpaceGrotesk_500Medium",
  },
});

