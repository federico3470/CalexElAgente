-- Calex OS sobre Hyprland (configuración Lua, Hyprland >= 0.55).
-- El escritorio Calex (Chromium en modo app) ocupa toda la pantalla; las apps nativas (Flatpak, pacman, AUR)
-- se abren como ventanas flotantes con esquinas redondeadas, blur y animaciones.

hl.monitor({ output = "", mode = "highrr", position = "auto", scale = "auto" })   -- la frecuencia más alta que dé la pantalla (Hz)

hl.env("XDG_CURRENT_DESKTOP", "Hyprland")
hl.env("XDG_SESSION_TYPE", "wayland")
hl.env("XDG_SESSION_DESKTOP", "Hyprland")
hl.env("MOZ_ENABLE_WAYLAND", "1")

hl.config({
    general = {
        border_size = 0, gaps_in = 0, gaps_out = 0, resize_on_border = true, layout = "dwindle",
    },
    decoration = {
        rounding = 22,
        rounding_power = 4,                       -- esquinas "squircle", más suaves que un arco circular
        blur = { enabled = true, size = 8, passes = 3, noise = 0.02 },
        shadow = { enabled = true, range = 32, render_power = 3, color = 0x66000000 },
    },
    animations = { enabled = true },
    input = {
        kb_layout = "es,us", kb_options = "grp:alt_shift_toggle", follow_mouse = 1,
        touchpad = { natural_scroll = true },
    },
    misc = {
        disable_hyprland_logo = true,
        force_default_wallpaper = 0,
        vrr = 1,
        background_color = 0xff0b0b12,
    },
})

hl.curve("smooth", { type = "bezier", points = { {0.2, 0.8}, {0.2, 1} } })
hl.curve("spring", { type = "bezier", points = { {0.32, 1.35}, {0.4, 1} } })
hl.animation({ leaf = "windows",    enabled = true, speed = 5, bezier = "spring", style = "popin 80%" })
hl.animation({ leaf = "windowsOut", enabled = true, speed = 4, bezier = "smooth", style = "popin 85%" })
hl.animation({ leaf = "fade",       enabled = true, speed = 4, bezier = "smooth" })
hl.animation({ leaf = "workspaces", enabled = true, speed = 5, bezier = "smooth", style = "slide" })

-- Todas las ventanas flotantes y centradas, excepto el escritorio Calex (a pantalla completa, sin esquinas)
hl.window_rule({ name = "calex-float",  match = { class = ".*" }, float = true, size = "1100 720", center = true })
hl.window_rule({ name = "calex-shell",  match = { title = "^Calex OS$" }, float = false, rounding = 0, no_shadow = true })
hl.window_rule({ name = "calex-chat",   match = { title = "^Calex$" }, size = "460 800" })

hl.on("hyprland.start", function()
    hl.exec_cmd("chromium --app=http://127.0.0.1:8800/ --ozone-platform=wayland --enable-features=VaapiVideoDecoder,CanvasOopRasterization --ignore-gpu-blocklist --enable-gpu-rasterization --lang=es --disable-features=Translate,TranslateUI --disable-translate --disable-sync --disable-component-update --no-first-run --noerrdialogs --autoplay-policy=no-user-gesture-required")
end)

local mod = "SUPER"
hl.bind(mod .. " + SPACE", hl.dsp.exec_cmd("hyprctl dispatch 'hl.dsp.focus({ window = \"title:^Calex OS$\" })'"))
hl.bind(mod .. " + RETURN", hl.dsp.exec_cmd("foot"))
hl.bind(mod .. " + Q", hl.dsp.window.close())
hl.bind(mod .. " + F", hl.dsp.window.fullscreen())
hl.bind(mod .. " + SHIFT + E", hl.dsp.exec_cmd("hyprctl dispatch 'hl.dsp.exit()'"))
for i = 1, 4 do
    hl.bind(mod .. " + " .. i, hl.dsp.focus({ workspace = i }))
    hl.bind(mod .. " + SHIFT + " .. i, hl.dsp.window.move({ workspace = i }))
end
hl.bind(mod .. " + mouse:272", hl.dsp.window.drag(),   { mouse = true })
hl.bind(mod .. " + mouse:273", hl.dsp.window.resize(), { mouse = true })
hl.bind("XF86AudioRaiseVolume", hl.dsp.exec_cmd("wpctl set-volume -l 1 @DEFAULT_AUDIO_SINK@ 5%+"), { locked = true, repeating = true })
hl.bind("XF86AudioLowerVolume", hl.dsp.exec_cmd("wpctl set-volume @DEFAULT_AUDIO_SINK@ 5%-"),      { locked = true, repeating = true })
hl.bind("XF86AudioMute",        hl.dsp.exec_cmd("wpctl set-mute @DEFAULT_AUDIO_SINK@ toggle"),     { locked = true })
hl.bind("XF86MonBrightnessUp",  hl.dsp.exec_cmd("brightnessctl set +5%"),                          { locked = true, repeating = true })
hl.bind("XF86MonBrightnessDown",hl.dsp.exec_cmd("brightnessctl set 5%-"),                          { locked = true, repeating = true })
