
package IdeaVote;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ideas")
@CrossOrigin(origins = "*")
public class IdeaController {

    private final IdeaRepository repository;

    public IdeaController(IdeaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Idea> getAllIdeas() {
        return repository.findAll();
    }

    @PostMapping
    public Idea createIdea(@RequestBody Idea idea) {
        idea.setId(null);
        if (idea.getVotes() == null) {
            idea.setVotes(0);
        }
        return repository.save(idea);
    }

    @PutMapping("/{id}/votes")
    public Idea updateVotes(
            @PathVariable Long id,
            @RequestParam Integer votes) {

        Idea idea = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Idea not found"));

        idea.setVotes(Math.max(0, votes));
        return repository.save(idea);
    }
}
