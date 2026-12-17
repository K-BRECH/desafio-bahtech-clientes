package br.com.bahtech.clientes;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "clientes")
public class Cliente {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String cpf;
    private String telefone;
    private String cep;
    private String cidade;
    private String estado;
    private String endereco;
    private String bairro;
    private String numero;
    private String complemento;
    private boolean ativo = true;

    @Column(insertable = false, updatable = false)
    private LocalDateTime criadoEm;
}
