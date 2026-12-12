#include <cctype>
#include <iostream>
#include <string>

using namespace std;

int main() {
    string tekstas = "laBAS rYTAS";
    bool zodzio_pradzia = true;
    for (char& raide : tekstas) {
        raide = zodzio_pradzia ? toupper(raide) : tolower(raide);
        zodzio_pradzia = !isalpha(raide);
    }
    cout << tekstas << "\n";
    return 0;
}
