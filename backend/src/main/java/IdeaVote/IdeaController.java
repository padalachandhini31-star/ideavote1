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
        if (idea.getStatus() == null || idea.getStatus().isBlank()) {
            idea.setStatus("New");
        }
        if (idea.getEffort() == null || idea.getEffort().isBlank()) {
            idea.setEffort("medium effort");
        }
        if (idea.getAuthor() == null || idea.getAuthor().isBlank()) {
            idea.setAuthor("Katia");
        }
        if (idea.getCommentCount() == null) {
            idea.setCommentCount(0);
        }
        if (idea.getEvaluations() == null) {
            idea.setEvaluations(0);
        }
        if (idea.getCommentsJson() == null || idea.getCommentsJson().isBlank()) {
            idea.setCommentsJson("[]");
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

    @PutMapping("/{id}")
    public Idea updateIdea(@PathVariable Long id, @RequestBody Idea incoming) {
        Idea idea = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Idea not found"));

        if (incoming.getTitle() != null && !incoming.getTitle().isBlank()) {
            idea.setTitle(incoming.getTitle());
        }
        if (incoming.getCategory() != null && !incoming.getCategory().isBlank()) {
            idea.setCategory(incoming.getCategory());
        }
        if (incoming.getDescription() != null) {
            idea.setDescription(incoming.getDescription());
        }
        if (incoming.getStatus() != null && !incoming.getStatus().isBlank()) {
            idea.setStatus(incoming.getStatus());
        }
        if (incoming.getEffort() != null && !incoming.getEffort().isBlank()) {
            idea.setEffort(incoming.getEffort());
        }
        if (incoming.getAuthor() != null && !incoming.getAuthor().isBlank()) {
            idea.setAuthor(incoming.getAuthor());
        }
        if (incoming.getVotes() != null) {
            idea.setVotes(Math.max(0, incoming.getVotes()));
        }
        if (incoming.getCommentCount() != null) {
            idea.setCommentCount(Math.max(0, incoming.getCommentCount()));
        }
        if (incoming.getEvaluations() != null) {
            idea.setEvaluations(Math.max(0, incoming.getEvaluations()));
        }
        if (incoming.getCommentsJson() != null) {
            idea.setCommentsJson(incoming.getCommentsJson());
        }

        return repository.save(idea);
    }
}
