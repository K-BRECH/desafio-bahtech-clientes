package br.com.bahtech.clientes;

import java.util.List;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteRepository repo;

    public ClienteController(ClienteRepository repo) { this.repo = repo; }

    @GetMapping
    public List<Cliente> listar(@RequestParam(defaultValue = "") String nome,
                                @RequestParam(defaultValue = "") String cpf) {
        return repo.buscar(nome.trim(), ClienteForm.digitos(cpf));
    }

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody ClienteForm form) {
        return salvar(new Cliente(), form);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> editar(@PathVariable Long id, @RequestBody ClienteForm form) {
        return repo.findById(id).<ResponseEntity<?>>map(c -> salvar(c, form))
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> status(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return repo.findById(id).<ResponseEntity<?>>map(c -> {
            c.setAtivo(Boolean.TRUE.equals(body.get("ativo")));
            return ResponseEntity.ok(repo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    private ResponseEntity<?> salvar(Cliente c, ClienteForm form) {
        Map<String, String> erros = form.validar();
        if (!erros.isEmpty()) return ResponseEntity.badRequest().body(Map.of("erros", erros));

        Long id = c.getId() == null ? -1L : c.getId();
        if (repo.existsByCpfAndIdNot(ClienteForm.digitos(form.cpf()), id))
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erros", Map.of("cpf", "CPF já cadastrado.")));

        form.aplicar(c);
        return ResponseEntity.ok(repo.save(c));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> duplicado() {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erros", Map.of("cpf", "CPF já cadastrado.")));
    }
}
