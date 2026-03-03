package com.mticket.backend.controller;

import com.mticket.backend.model.User;
import com.mticket.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173") // Vite default port
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    private static final String ADMIN_SECRET_KEY = "MTICKET_ADMIN_2024";

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        System.out.println("Signup request received for: " + user.getUsername() + ", Role: " + user.getRole());
        try {
            if ("ADMIN".equals(user.getRole())) {
                if (!ADMIN_SECRET_KEY.equals(user.getAdminKey())) {
                    return ResponseEntity.badRequest().body("Invalid Admin Key!");
                }
            }

            if (userRepository.findByUsername(user.getUsername()) != null) {
                System.out.println("Username taken: " + user.getUsername());
                return ResponseEntity.badRequest().body("Username is already taken!");
            }
            if (userRepository.findByEmail(user.getEmail()) != null) {
                System.out.println("Email taken: " + user.getEmail());
                return ResponseEntity.badRequest().body("Email is already in use!");
            }
            userRepository.save(user);
            System.out.println("User saved successfully: " + user.getId());
            return ResponseEntity.ok("User registered successfully!");
        } catch (Exception e) {
            System.err.println("Error during signup: ");
            e.printStackTrace();
            return ResponseEntity.status(500).body("Internal Server Error: " + e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody User loginRequest) {
        User user = userRepository.findByUsername(loginRequest.getUsername());
        if (user != null && user.getPassword().equals(loginRequest.getPassword())) {
            return ResponseEntity.ok(user); // Return user object (or JWT in real app)
        }
        return ResponseEntity.status(401).body("Invalid username or password");
    }
}
