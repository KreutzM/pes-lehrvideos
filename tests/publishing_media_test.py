"""Publishing safeguards and a short local stream-copy regression."""
import hashlib
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts/publishing"))
from fan_control import checked_path, reserve_output, verify_hash
from media import MediaTools, encode_card, packets, verify_packets, verify_video_stream


class PublishingTest(unittest.TestCase):
    def test_hash_paths_and_exclusive_output(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            out = root / "out/publishing"
            out.mkdir(parents=True)
            data = out / "input.txt"
            data.write_text("Master")
            expected = hashlib.sha256(b"Master").hexdigest()
            verify_hash(checked_path(data, root), expected)
            data.write_text("Andere Daten")
            with self.assertRaisesRegex(ValueError, "SHA-256"):
                verify_hash(data, expected)
            alias = out / "alias.txt"
            alias.symlink_to(data)
            with self.assertRaisesRegex(ValueError, "Pfad"):
                checked_path(alias, root)
            with self.assertRaises(ValueError):
                checked_path(out / "../publishing/input.txt", root)
            with self.assertRaises(ValueError):
                reserve_output(root, root / "wrong")
            with self.assertRaises(ValueError):
                reserve_output(root, out / "bad'name")
            output = out / "release"
            reserve_output(root, output)
            with self.assertRaises(FileExistsError):
                reserve_output(root, output)
            output.mkdir()
            (output / "sentinel").write_text("existing package")
            with self.assertRaises(FileExistsError):
                reserve_output(root, output)
            self.assertEqual((output / "sentinel").read_text(), "existing package")

    def test_stream_copy_entire_body_and_negative_cases(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp)
            tools = MediaTools(directory)
            video = directory / "concat.mp4"
            clips = []
            for name, color in zip(("intro", "body", "outro"), ("blue", "green", "red"), strict=True):
                still = directory / (name + ".png")
                tools.ffmpeg("-f", "lavfi", "-i", f"color={color}:s=1920x1080",
                             "-frames:v", 1, "-threads:v", 1, still)
                target = directory / (name + ".mp4")
                encode_card(tools, still, target, 30)
                clips.append(target)
            concat = directory / "segments.ffconcat"
            concat.write_text("ffconcat version 1.0\n" + "".join(f"file {clip.name}\nduration 1.000000\n" for clip in clips))
            tools.ffmpeg("-f", "concat", "-safe", 1, "-auto_convert", 0, "-i", concat,
                         "-c:v", "copy", "-video_track_timescale", 90000, video)
            reference = packets(tools, clips[1], "body")
            output = packets(tools, video, "output")
            info = tools.probe(clips[1], "body")["streams"][0]
            extradata = info["extradata_hash"]
            verify_video_stream(tools.probe(video, "output")["streams"][0], 90, extradata)
            verify_packets(reference, output[30:60], 30)
            tools.ffmpeg("-i", video, "-f", "null", "-")
            with self.assertRaises(ValueError):
                verify_packets(reference, output[30:59], 30)
            with self.assertRaises(ValueError):
                verify_packets(reference, output[30:60], 31)
            with self.assertRaises(ValueError):
                verify_packets(reference, output[:30], 0)
            with self.assertRaises(ValueError):
                verify_video_stream(info, 30, "modified SPS/PPS")
            with self.assertRaises(ValueError):
                verify_video_stream({**info, "level": 41}, 30, extradata)


if __name__ == "__main__":
    unittest.main()
