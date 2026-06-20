#!/usr/bin/env bash
# =============================================================================
# manage-emulator.sh — Interactive Android Emulator Manager
# Usage: bash scripts/manage-emulator.sh [start|stop|list|status]
# =============================================================================

set -euo pipefail

# ── Color codes ──────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# ── Helpers ──────────────────────────────────────────────────────────────────
banner() {
    echo -e "\n${BOLD}${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BOLD}${CYAN}  🤖  Android Emulator Manager${NC}"
    echo -e "${BOLD}${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

ok()   { echo -e "${GREEN}✔${NC}  $*"; }
warn() { echo -e "${YELLOW}⚠${NC}  $*"; }
err()  { echo -e "${RED}✘${NC}  $*" >&2; }
info() { echo -e "${CYAN}ℹ${NC}  $*"; }

# ── Detect emulator binary ───────────────────────────────────────────────────
find_emulator() {
    if command -v emulator &>/dev/null; then
        echo "emulator"
        return
    fi

    # Try ANDROID_HOME / ANDROID_SDK_ROOT
    local sdk_root="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
    if [[ -n "$sdk_root" && -x "$sdk_root/emulator/emulator" ]]; then
        echo "$sdk_root/emulator/emulator"
        return
    fi

    # Common Windows paths via WSL / Git Bash
    local win_paths=(
        "$HOME/AppData/Local/Android/Sdk/emulator/emulator.exe"
        "/c/Users/$USER/AppData/Local/Android/Sdk/emulator/emulator.exe"
    )
    for p in "${win_paths[@]}"; do
        if [[ -x "$p" ]]; then
            echo "$p"
            return
        fi
    done

    err "Cannot find 'emulator' binary."
    err "Set ANDROID_HOME or ANDROID_SDK_ROOT environment variable."
    exit 1
}

# ── Detect adb binary ────────────────────────────────────────────────────────
find_adb() {
    if command -v adb &>/dev/null; then
        echo "adb"
        return
    fi
    local sdk_root="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
    if [[ -n "$sdk_root" && -x "$sdk_root/platform-tools/adb" ]]; then
        echo "$sdk_root/platform-tools/adb"
        return
    fi
    err "Cannot find 'adb' binary."
    exit 1
}

EMULATOR_BIN="$(find_emulator)"
ADB_BIN="$(find_adb)"

# ── List available AVDs ──────────────────────────────────────────────────────
list_avds() {
    local avds
    avds=$("$EMULATOR_BIN" -list-avds 2>/dev/null || true)
    if [[ -z "$avds" ]]; then
        warn "No AVDs found. Create one via Android Studio → AVD Manager."
        return 1
    fi
    echo "$avds"
}

# ── Show running emulators ───────────────────────────────────────────────────
running_emulators() {
    "$ADB_BIN" devices 2>/dev/null | grep "emulator" | awk '{print $1}' || true
}

# ── cmd_list ─────────────────────────────────────────────────────────────────
cmd_list() {
    banner
    info "Available AVDs installed on this machine:\n"
    local avds
    avds=$(list_avds) || { exit 1; }
    local i=1
    while IFS= read -r avd; do
        echo -e "  ${BOLD}[$i]${NC}  $avd"
        ((i++))
    done <<< "$avds"
    echo ""
}

# ── cmd_status ───────────────────────────────────────────────────────────────
cmd_status() {
    banner
    local running
    running=$(running_emulators)
    if [[ -z "$running" ]]; then
        warn "No emulators currently running."
    else
        ok "Running emulators:"
        echo "$running" | while read -r dev; do
            local avd_name
            avd_name=$("$ADB_BIN" -s "$dev" emu avd name 2>/dev/null | head -1 | tr -d '\r' || echo "unknown")
            echo -e "  ${GREEN}▶${NC}  $dev  (AVD: $avd_name)"
        done
    fi
    echo ""
}

# ── cmd_start ────────────────────────────────────────────────────────────────
cmd_start() {
    banner

    local avds
    avds=$(list_avds) || { exit 1; }

    # Build array
    local avd_array=()
    while IFS= read -r avd; do
        avd_array+=("$avd")
    done <<< "$avds"

    local count="${#avd_array[@]}"

    if [[ $count -eq 0 ]]; then
        warn "No AVDs found. Cannot start emulator."
        exit 1
    fi

    echo -e "${BOLD}Select an AVD to start:${NC}\n"
    for i in "${!avd_array[@]}"; do
        echo -e "  ${BOLD}[$((i+1))]${NC}  ${avd_array[$i]}"
    done
    echo ""

    local choice
    while true; do
        read -rp "$(echo -e "${CYAN}Enter number [1-${count}]:${NC} ")" choice
        if [[ "$choice" =~ ^[0-9]+$ ]] && (( choice >= 1 && choice <= count )); then
            break
        fi
        warn "Invalid selection. Enter a number between 1 and ${count}."
    done

    local selected_avd="${avd_array[$((choice-1))]}"

    echo ""
    info "Starting AVD: ${BOLD}${selected_avd}${NC}"
    info "Options: cold boot, headless, or default (with window)"
    echo ""
    echo -e "  ${BOLD}[1]${NC}  Default (with window)"
    echo -e "  ${BOLD}[2]${NC}  Headless (no window, faster for CI)"
    echo -e "  ${BOLD}[3]${NC}  Cold boot (wipe state)"
    echo ""

    local mode_choice
    read -rp "$(echo -e "${CYAN}Enter mode [1-3, default=1]:${NC} ")" mode_choice
    mode_choice="${mode_choice:-1}"

    local extra_flags=""
    case "$mode_choice" in
        2) extra_flags="-no-window -no-audio" ;;
        3) extra_flags="-no-snapshot-load" ;;
        *) extra_flags="" ;;
    esac

    echo ""
    info "Launching emulator in background..."
    nohup "$EMULATOR_BIN" -avd "$selected_avd" $extra_flags > /tmp/emulator-"$selected_avd".log 2>&1 &
    local emu_pid=$!
    ok "Emulator PID: ${emu_pid} | Log: /tmp/emulator-${selected_avd}.log"

    echo ""
    info "Waiting for device to come online (up to 120s)..."
    local timeout=120
    local elapsed=0
    local booted=false
    while (( elapsed < timeout )); do
        local state
        state=$("$ADB_BIN" -s emulator-5554 get-state 2>/dev/null || true)
        if [[ "$state" == "device" ]]; then
            # Check boot completed
            local boot_flag
            boot_flag=$("$ADB_BIN" -s emulator-5554 shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || echo "0")
            if [[ "$boot_flag" == "1" ]]; then
                booted=true
                break
            fi
        fi
        sleep 3
        ((elapsed+=3))
        echo -ne "${CYAN}  ⏳ ${elapsed}s elapsed...\r${NC}"
    done

    echo ""
    if [[ "$booted" == true ]]; then
        ok "Emulator is ready! Device: emulator-5554"
    else
        warn "Emulator may still be booting. Check: adb devices"
        warn "Log: /tmp/emulator-${selected_avd}.log"
    fi
    echo ""
}

# ── cmd_stop ─────────────────────────────────────────────────────────────────
cmd_stop() {
    banner

    local running
    running=$(running_emulators)

    if [[ -z "$running" ]]; then
        warn "No running emulators found."
        exit 0
    fi

    local running_array=()
    while IFS= read -r dev; do
        running_array+=("$dev")
    done <<< "$running"

    local count="${#running_array[@]}"

    if [[ $count -eq 1 ]]; then
        info "Stopping: ${running_array[0]}"
        "$ADB_BIN" -s "${running_array[0]}" emu kill 2>/dev/null || true
        ok "Emulator stopped."
    else
        echo -e "${BOLD}Running emulators:${NC}\n"
        for i in "${!running_array[@]}"; do
            local avd_name
            avd_name=$("$ADB_BIN" -s "${running_array[$i]}" emu avd name 2>/dev/null | head -1 | tr -d '\r' || echo "unknown")
            echo -e "  ${BOLD}[$((i+1))]${NC}  ${running_array[$i]}  (AVD: $avd_name)"
        done
        echo -e "  ${BOLD}[A]${NC}  Stop ALL"
        echo ""

        local choice
        read -rp "$(echo -e "${CYAN}Enter selection:${NC} ")" choice

        if [[ "${choice^^}" == "A" ]]; then
            for dev in "${running_array[@]}"; do
                "$ADB_BIN" -s "$dev" emu kill 2>/dev/null || true
                ok "Stopped: $dev"
            done
        elif [[ "$choice" =~ ^[0-9]+$ ]] && (( choice >= 1 && choice <= count )); then
            local dev="${running_array[$((choice-1))]}"
            "$ADB_BIN" -s "$dev" emu kill 2>/dev/null || true
            ok "Stopped: $dev"
        else
            err "Invalid selection."
            exit 1
        fi
    fi
    echo ""
}

# ── Main ─────────────────────────────────────────────────────────────────────
COMMAND="${1:-menu}"

case "$COMMAND" in
    list)   cmd_list ;;
    status) cmd_status ;;
    start)  cmd_start ;;
    stop)   cmd_stop ;;
    menu|"")
        banner
        echo -e "${BOLD}What would you like to do?${NC}\n"
        echo -e "  ${BOLD}[1]${NC}  Start an emulator"
        echo -e "  ${BOLD}[2]${NC}  Stop a running emulator"
        echo -e "  ${BOLD}[3]${NC}  List available AVDs"
        echo -e "  ${BOLD}[4]${NC}  Show running emulator status"
        echo -e "  ${BOLD}[q]${NC}  Quit"
        echo ""
        read -rp "$(echo -e "${CYAN}Select [1-4, q]:${NC} ")" opt
        case "$opt" in
            1) cmd_start ;;
            2) cmd_stop ;;
            3) cmd_list ;;
            4) cmd_status ;;
            q|Q) info "Goodbye!" ; exit 0 ;;
            *) err "Invalid option." ; exit 1 ;;
        esac
        ;;
    *)
        err "Unknown command: $COMMAND"
        echo -e "Usage: $0 [start|stop|list|status]"
        exit 1
        ;;
esac
