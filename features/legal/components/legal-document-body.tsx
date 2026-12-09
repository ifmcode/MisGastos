import { View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useFormTheme } from "@/shared/hooks/use-form-theme";

import { legalStyles as styles } from "../styles/legal.styles";
import type { LegalBlock } from "../types/legal-document.types";

export interface LegalDocumentBodyProps {
  blocks: readonly LegalBlock[];
}

/** Renders the structured legal document with native text, lists and tables. */
export function LegalDocumentBody({ blocks }: LegalDocumentBodyProps) {
  const theme = useFormTheme();
  const bodyColor = { color: theme.text };
  const mutedColor = { color: theme.muted };
  const cardStyle = [
    styles.tableCard,
    { borderColor: theme.border, backgroundColor: theme.surface },
  ];

  return (
    <View style={styles.body}>
      {blocks.map((block, index) => {
        if (block.kind === "heading") {
          return (
            <ThemedText
              key={index}
              type={block.level === 2 ? "subtitle" : "defaultSemiBold"}
              style={styles.bodyHeading}
            >
              {block.text}
            </ThemedText>
          );
        }

        if (block.kind === "paragraph") {
          return (
            <ThemedText key={index} style={[styles.bodyParagraph, bodyColor]}>
              {block.text}
            </ThemedText>
          );
        }

        if (block.kind === "list") {
          return (
            <View key={index} style={styles.body}>
              {block.items.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.bulletRow}>
                  <ThemedText style={[styles.bullet, mutedColor]}>•</ThemedText>
                  <ThemedText
                    style={[styles.bodyParagraph, bodyColor, { flex: 1 }]}
                  >
                    {item}
                  </ThemedText>
                </View>
              ))}
            </View>
          );
        }

        if (block.kind === "identity") {
          return (
            <View key={index} style={cardStyle}>
              {block.rows.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.identityRow}>
                  <ThemedText type="defaultSemiBold">
                    {row.label}
                  </ThemedText>
                  <ThemedText style={[styles.bodyParagraph, mutedColor]}>
                    {row.value}
                  </ThemedText>
                </View>
              ))}
            </View>
          );
        }

        return (
          <View key={index} style={cardStyle}>
            {block.rows.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.tableRow}>
                {row.map((cell, cellIndex) => {
                  const header = block.headers[cellIndex];

                  return (
                    <ThemedText
                      key={cellIndex}
                      style={[styles.bodyParagraph, bodyColor]}
                    >
                      {header ? `${header}: ` : ""}
                      {cell}
                    </ThemedText>
                  );
                })}
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}
