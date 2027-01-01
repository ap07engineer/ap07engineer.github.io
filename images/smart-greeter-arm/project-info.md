# Smart Greeter Arm

Context: personal project.

Problem: build a doorway greeter that waves back at a person who waves at it, without waving at everyone who walks past.

Approach: Raspberry Pi 3 B+ running Python. A PIR (passive infrared) motion sensor detects a person entering, then an HC-SR04 ultrasonic sensor watches for a waving hand within about 2 m, read as the measured distance rising and falling repeatedly. Once it sees that pattern, a single servo drives a LEGO arm back and forth to wave back. A push button arms and disarms the system, with the current state shown on a 16x2 LCD. The two sensors work as a two-stage trigger: PIR confirms someone is there, ultrasonic confirms they're actually waving, which cuts false triggers from people just walking by.

Result: working greeter that waved back on detecting a hand wave, armed and disarmed from the button with LCD status. TODO (optional): how reliably it triggered.

Video: https://youtu.be/gC43uj1454I . Embed it as the project hero with 01-main.jpg as the poster (youtube-nocookie, lazy-loaded).

## Images
- 01-main.jpg: caption "Servo-driven LEGO arm (left), PIR motion sensor (center), and ultrasonic sensor with LCD status display (right)."
