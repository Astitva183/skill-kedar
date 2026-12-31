import { Config } from "@remotion/cli/config";

Config.setChromiumOpenGlRenderer("angle");
Config.setHardwareAcceleration("if-possible");
Config.setVideoBitrate("16M");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
