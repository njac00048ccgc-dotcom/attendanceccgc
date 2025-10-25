package com.example.AttendanceSystem;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    public static class LoginRequest {
        public String username;
        public String password;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        Optional<User> userOptional = userRepository.findById(loginRequest.username);
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            if (user.getPassword().equals(loginRequest.password)) {
                return ResponseEntity.ok(Map.of("success", true, "user", user));
            }
        }
        return ResponseEntity.status(401).body(Map.of("success", false, "message", "Invalid username or password."));
    }

    // This is the new search endpoint.
    @GetMapping("/users/search")
    public List<User> searchUsers(@RequestParam String query) {
        return userRepository.findByNameContainingIgnoreCaseOrUsernameContainingIgnoreCase(query, query);
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/users")
    public ResponseEntity<?> addUser(@RequestBody User newUser) {
        if (userRepository.existsById(newUser.getUsername())) {
            return ResponseEntity.status(409).body(Map.of("success", false, "message", "Username already exists."));
        }
        User savedUser = userRepository.save(newUser);
        return ResponseEntity.ok(Map.of("success", true, "user", savedUser));
    }

    @GetMapping("/users/{username}")
    public ResponseEntity<User> getUserDetails(@PathVariable String username) {
        return userRepository.findById(username)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{username}")
    public ResponseEntity<?> updateUser(@PathVariable String username, @RequestBody User updatedUser) {
        return userRepository.findById(username).map(user -> {
            user.setName(updatedUser.getName());
            user.setEmail(updatedUser.getEmail());
            user.setContact(updatedUser.getContact());
            if (updatedUser.getPassword() != null && !updatedUser.getPassword().isEmpty()) {
                user.setPassword(updatedUser.getPassword());
            }
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("success", true, "message", "User updated successfully."));
        }).orElse(ResponseEntity.notFound().build());
    }
}