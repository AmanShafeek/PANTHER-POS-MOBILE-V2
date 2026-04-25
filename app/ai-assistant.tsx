import React, { useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Pressable,
    TextInput,
    Platform,
    KeyboardAvoidingView,
    ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/context/ThemeContext";
import { MenuButton } from "@/components/Sidebar";
import { processQuery } from "@/services/IntentEngine";

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: string;
    actionType?: "SALES_REPORT" | "STOCK_CHECK" | "COMMAND";
    actionData?: any;
}

const INITIAL_MSG: Message[] = [
    { id: "m1", text: "👋 Welcome to **PantherAI**! I'm connected to your live database and can help you with:\n\n• 📊 Sales reports — \"Today's sales\"\n• 📦 Stock checks — \"Stock of product name\"\n• ⚠️ Alerts — \"Low stock items\"\n• 🏆 Analytics — \"Top sellers\"\n• 👥 CRM — \"Total customers\"\n\nTry asking me anything!", isUser: false, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
];

export default function AIAssistScreen() {
  const { colors: Colors } = useTheme();
  const styles = createStyles(Colors);
    const insets = useSafeAreaInsets();
    const topPad = Platform.OS === "web" ? 67 : insets.top;

    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Message[]>(INITIAL_MSG);
    const [isThinking, setIsThinking] = useState(false);
    const scrollViewRef = useRef<ScrollView>(null);

    const handleSend = async () => {
        if (!input.trim() || isThinking) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        const userText = input.trim();
        const newMsg: Message = {
            id: Date.now().toString(),
            text: userText,
            isUser: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, newMsg]);
        setInput("");
        setIsThinking(true);

        try {
            // Process through real intent engine (hits Supabase)
            const result = await processQuery(userText);

            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                text: result.response,
                isUser: false,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                actionType: result.widget === "sales" ? "SALES_REPORT"
                    : result.widget === "stock" ? "STOCK_CHECK"
                    : undefined,
                actionData: result.data || undefined,
            };
            setMessages(prev => [...prev, aiMsg]);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (err) {
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                text: "Sorry, I encountered an error processing your request. Please try again.",
                isUser: false,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsThinking(false);
        }
    };

    const renderActionWidget = (msg: Message) => {
        if (!msg.actionType || !msg.actionData) return null;

        if (msg.actionType === "SALES_REPORT") {
            return (
                <View style={styles.actionWidget}>
                    <View style={styles.widgetHeader}>
                        <Ionicons name="bar-chart" size={16} color={Colors.accent} />
                        <Text style={styles.widgetTitle}>Today's Summary</Text>
                    </View>
                    <View style={styles.widgetStats}>
                        <View style={styles.statBox}>
                            <Text style={styles.statLabel}>Total Sales</Text>
                            <Text style={[styles.statValue, { color: Colors.green }]}>₹{msg.actionData.total}</Text>
                        </View>
                        <View style={styles.statBox}>
                            <Text style={styles.statLabel}>Bills</Text>
                            <Text style={styles.statValue}>{msg.actionData.bills}</Text>
                        </View>
                    </View>
                    <View style={styles.widgetFooter}>
                        <Text style={styles.widgetFooterText}>Cash: ₹{msg.actionData.cash}  |  UPI: ₹{msg.actionData.upi}</Text>
                    </View>
                </View>
            );
        }
        return null;
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            {/* Header */}
            <View style={[styles.header, { paddingTop: topPad + 8 }]}>
                <MenuButton />
                <View style={styles.headerTitleWrap}>
                    <View style={styles.aiBadge}>
                        <Ionicons name="sparkles" size={16} color={Colors.accent} />
                    </View>
                    <Text style={styles.headerTitle}>Panther AI</Text>
                </View>
                <Pressable onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
                    <Ionicons name="ellipsis-vertical" size={24} color={Colors.textPrimary} />
                </Pressable>
            </View>

            {/* Chat Area */}
            <ScrollView
                ref={scrollViewRef}
                style={styles.chatArea}
                contentContainerStyle={styles.chatContent}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {messages.map(msg => (
                    <View key={msg.id} style={[styles.messageRow, msg.isUser ? styles.messageRowUser : styles.messageRowAI]}>
                        {!msg.isUser && (
                            <View style={styles.aiAvatar}>
                                <Ionicons name="planet" size={16} color={Colors.accent} />
                            </View>
                        )}
                        <View style={[styles.bubble, msg.isUser ? styles.bubbleUser : styles.bubbleAI]}>
                            <Text style={[styles.messageText, msg.isUser && { color: Colors.textInverse }]}>{msg.text}</Text>
                            {renderActionWidget(msg)}
                            <Text style={[styles.timestamp, msg.isUser && { color: "rgba(255,255,255,0.7)" }]}>{msg.timestamp}</Text>
                        </View>
                    </View>
                ))}
            </ScrollView>

            {/* Input Area */}
            <View style={[styles.inputContainer, { paddingBottom: insets.bottom || 20 }]}>
                <Pressable style={styles.iconBtn}>
                    <Ionicons name="mic-outline" size={24} color={Colors.textSecondary} />
                </Pressable>
                <TextInput
                    value={input}
                    onChangeText={setInput}
                    placeholder="Ask PantherPOS anything..."
                    placeholderTextColor={Colors.textMuted}
                    style={styles.textInput}
                    multiline
                    maxLength={200}
                />
                <Pressable
                    onPress={handleSend}
                    style={[styles.sendBtn, !input.trim() && { opacity: 0.5 }]}
                    disabled={!input.trim()}
                >
                    <Ionicons name="send" size={18} color={Colors.textInverse} />
                </Pressable>
            </View>
        </KeyboardAvoidingView>
    );
}

const createStyles = (Colors: any) => StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.bg },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    headerTitleWrap: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8
    },
    aiBadge: {
        backgroundColor: Colors.accentSoft,
        padding: 4,
        borderRadius: 8,
    },
    headerTitle: {
        fontFamily: "DMSans_700Bold",
        fontSize: 18,
        color: Colors.textPrimary,
    },
    chatArea: {
        flex: 1,
    },
    chatContent: {
        padding: 20,
        gap: 16,
    },
    messageRow: {
        flexDirection: "row",
        alignItems: "flex-end",
        maxWidth: "85%",
        gap: 8,
    },
    messageRowUser: {
        alignSelf: "flex-end",
    },
    messageRowAI: {
        alignSelf: "flex-start",
    },
    aiAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.bgElevated,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: Colors.borderLight,
        marginBottom: 4,
    },
    bubble: {
        borderRadius: 16,
        padding: 14,
    },
    bubbleUser: {
        backgroundColor: Colors.accent,
        borderBottomRightRadius: 4,
    },
    bubbleAI: {
        backgroundColor: Colors.bgCard,
        borderWidth: 1,
        borderColor: Colors.border,
        borderBottomLeftRadius: 4,
        flex: 1,
    },
    messageText: {
        fontFamily: "DMSans_400Regular",
        fontSize: 15,
        color: Colors.textPrimary,
        lineHeight: 22,
    },
    timestamp: {
        fontFamily: "DMSans_400Regular",
        fontSize: 10,
        color: Colors.textMuted,
        alignSelf: "flex-end",
        marginTop: 6,
    },
    actionWidget: {
        backgroundColor: Colors.bg,
        borderRadius: 12,
        padding: 12,
        marginTop: 12,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    widgetHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginBottom: 10,
    },
    widgetTitle: {
        fontFamily: "DMSans_600SemiBold",
        fontSize: 13,
        color: Colors.textPrimary,
    },
    widgetStats: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 10,
    },
    statBox: {
        flex: 1,
        backgroundColor: Colors.bgCard,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Colors.borderLight,
    },
    statLabel: {
        fontFamily: "DMSans_400Regular",
        fontSize: 11,
        color: Colors.textSecondary,
        marginBottom: 2,
    },
    statValue: {
        fontFamily: "DMSans_700Bold",
        fontSize: 16,
        color: Colors.textPrimary,
    },
    widgetFooter: {
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: Colors.borderLight,
    },
    widgetFooterText: {
        fontFamily: "DMSans_500Medium",
        fontSize: 11,
        color: Colors.textSecondary,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "flex-end",
        paddingTop: 12,
        paddingHorizontal: 16,
        backgroundColor: Colors.bg,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        gap: 8,
    },
    iconBtn: {
        padding: 8,
        marginBottom: 4,
    },
    textInput: {
        flex: 1,
        minHeight: 44,
        maxHeight: 120,
        backgroundColor: Colors.bgCard,
        borderRadius: 22,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 12,
        fontFamily: "DMSans_400Regular",
        fontSize: 15,
        color: Colors.textPrimary,
        borderWidth: 1,
        borderColor: Colors.borderLight,
        marginBottom: 6,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.accent,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 6,
    },
});
