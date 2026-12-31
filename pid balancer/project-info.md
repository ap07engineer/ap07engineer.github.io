# PID Ball Balancing Machine

Context: personal project. Closed-loop ball-on-beam balancer.

Hardware: Raspberry Pi with GPIO breakout and breadboard, HC-SR04 ultrasonic sensor measuring ball position at the end of the beam, hobby servo tilting the beam through a linkage, LEGO frame for fast iteration.

Software: Python PID loop on the Raspberry Pi. Reads ball distance, computes error from the setpoint, and drives the servo pulse width. Live serial log of position, servo pulse and state (shown on the monitor in the photo).

Problem: balance a freely rolling ball at a set point on a tilting beam, using only a noisy ultrasonic sensor for feedback.

Approach: 50 Hz PID loop in Python (Kp 4.0, Ki 0.1, Kd 9.0), setpoint 17 cm. Wrote a beam-mapping debug script to locate sensor glitches, then added 20 ms echo timeouts and a 2-20 cm validity window to reject false readings (wall/ceiling echoes). Added integral anti-windup (reset when error exceeds 15 cm), servo rate limiting (110 us per step, 170 in recovery), and stronger correction zones near both beam ends to recover the ball before it fell off. Beam resets flat whenever the ball is lost.

Result: held the ball at a 17 cm setpoint, mostly within about +/-3 cm (from the live position log).

Video: https://youtu.be/PFI2LEaQQYI . Embed it on the project page as the hero, with 01-main.jpg as the poster image (youtube-nocookie embed, lazy-loaded).

## Images
- 01-main.jpg: caption "LEGO frame, servo-driven beam and ultrasonic sensor, with the live control log on screen."
