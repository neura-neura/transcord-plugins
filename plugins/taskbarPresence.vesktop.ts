/*
 * Transcord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { MediaEngineStore, RelationshipStore, SelectedChannelStore, UserStore, VoiceStateStore } from "@webpack/common";

type VoiceIndicator = "idle" | "speaking" | "muted";
type TaskbarNative = {
    setVoice(state: VoiceIndicator | null): Promise<void>;
    flashMessage(enabled: boolean): Promise<void>;
};

function nativeTaskbar() {
    return (window as Window & { VesktopNative?: { taskbarPresence?: TaskbarNative } }).VesktopNative?.taskbarPresence;
}

let cleanup: (() => void) | undefined;
let voiceChannel: string | undefined;
let speaking = false;
let lastIndicator: VoiceIndicator | null | undefined;

function updateVoice() {
    const channel = SelectedChannelStore?.getVoiceChannelId() ?? undefined;
    if (channel !== voiceChannel) {
        voiceChannel = channel;
        speaking = false;
    }

    const userId = UserStore?.getCurrentUser()?.id;
    const voice = channel && userId ? VoiceStateStore?.getVoiceStateForChannel(channel, userId) : undefined;
    const muted =
        MediaEngineStore?.isSelfMute() ||
        MediaEngineStore?.isSelfDeaf() ||
        voice?.mute ||
        voice?.deaf ||
        voice?.suppress;
    if (muted || !channel) speaking = false;

    const indicator = settings.store.showVoice && channel ? (muted ? "muted" : speaking ? "speaking" : "idle") : null;
    if (lastIndicator === indicator) return;

    lastIndicator = indicator;
    void nativeTaskbar()?.setVoice(indicator);
}

const settings = definePluginSettings({
    showVoice: {
        type: OptionType.BOOLEAN,
        description: "Mostrar el estado de voz en el icono de la barra de tareas",
        default: true,
        onChange: () => {
            if (cleanup) updateVoice();
        }
    },
    flashOnMessage: {
        type: OptionType.BOOLEAN,
        description: "Parpadear con mensajes nuevos hasta volver a Transcord",
        default: true,
        onChange: enabled => {
            if (cleanup && !enabled) void nativeTaskbar()?.flashMessage(false);
        }
    }
});

export default definePlugin({
    name: "TaskbarPresence",
    description: "Muestra tu estado de voz y hace parpadear el icono de Transcord al recibir mensajes en Windows.",
    authors: [{ name: "neura-neura (GitHub)", id: 0n }],
    settings,

    start() {
        const native = nativeTaskbar();
        if (!native) return;

        const stores = [SelectedChannelStore, MediaEngineStore, VoiceStateStore].filter(store => store != null);
        for (const store of stores) store.addChangeListener(updateVoice);

        cleanup = () => {
            for (const store of stores) store.removeChangeListener(updateVoice);
            void native.setVoice(null);
            void native.flashMessage(false);
            voiceChannel = undefined;
            speaking = false;
            lastIndicator = undefined;
        };
        void native.flashMessage(false);
        updateVoice();
    },

    stop() {
        cleanup?.();
        cleanup = undefined;
    },

    flux: {
        SPEAKING({ userId, speakingFlags }: { userId: string; speakingFlags: number }) {
            if (!cleanup || userId !== UserStore?.getCurrentUser()?.id) return;

            // The low bit represents microphone activity. Other bits can also be set for screen-share audio.
            speaking = (speakingFlags & 1) !== 0;
            updateVoice();
        },
        MESSAGE_CREATE({ message, optimistic }: { message?: { author?: { id: string } }; optimistic?: boolean }) {
            if (!cleanup || !settings.store.flashOnMessage || optimistic) return;

            const authorId = message?.author?.id;
            const currentUserId = UserStore?.getCurrentUser()?.id;
            if (
                !authorId ||
                !currentUserId ||
                authorId === currentUserId ||
                RelationshipStore?.isBlocked(authorId) ||
                RelationshipStore?.isIgnored(authorId)
            )
                return;

            void nativeTaskbar()?.flashMessage(true);
        }
    }
});
