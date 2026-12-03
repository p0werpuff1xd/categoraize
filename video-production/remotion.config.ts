import { Config } from "@remotion/cli/config";

Config.setBrowserExecutable("/opt/pw-browsers/chromium");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(85);
Config.setCodec("h264");
Config.setConcurrency(2);
Config.setChromiumHeadlessMode("new");
