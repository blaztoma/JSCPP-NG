#include <iostream>
#include <fstream>
using namespace std;

int main(){ifstream f("data.csv");char c;f.get(c);cout<<c<<" "<<f.peek();return 0;}
