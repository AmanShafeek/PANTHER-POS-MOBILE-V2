import React from 'react';
import { View, Modal, ActivityIndicator, Image, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface LoadingModalProps {
    visible: boolean;
    message?: string;
}

export const LoadingModal: React.FC<LoadingModalProps> = ({ visible, message }) => {
    const { colors: Colors } = useTheme();

    return (
        <Modal transparent visible={visible} animationType="fade">
            <View style={styles.overlay}>
                <View style={[styles.container, { backgroundColor: Colors.bgCard }]}>
                    <Image
                        source={require('@/assets/images/panther.jpg')}
                        style={styles.logo}
                        resizeMode="cover"
                    />
                    <ActivityIndicator size="large" color={Colors.accent} />
                    {message && (
                        <Text style={[styles.message, { color: Colors.textPrimary }]}>
                            {message}
                        </Text>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        padding: 30,
        borderRadius: 20,
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        minWidth: 200,
    },
    logo: {
        width: 100,
        height: 100,
        borderRadius: 20,
        marginBottom: 20,
    },
    message: {
        marginTop: 15,
        fontFamily: 'DMSans_500Medium',
        fontSize: 16,
        textAlign: 'center',
    },
});
